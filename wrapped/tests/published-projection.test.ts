import { describe, expect, test } from 'bun:test';
import { DEMO_STORIES } from '../src/lib/demoStories';
import { toPublishedStory } from '../src/types/wrapped';

describe('published story projection', () => {
  test('omits private authoring fields and unknown nested properties', () => {
    const source = JSON.parse(JSON.stringify(DEMO_STORIES[0])) as any;
    source.rawMessage = 'PRIVATE RAW MESSAGE MUST NEVER LEAK';
    source.personalNote = 'PRIVATE PERSONAL NOTE MUST NEVER LEAK';
    source.relationshipHistory = 'PRIVATE RELATIONSHIP HISTORY MUST NEVER LEAK';
    source.includePrivateOnShareCard = false;
    source.shareCard = { includePrivateQuote: false, internalSecret: 'PRIVATE SHARE CONFIG' };
    source.chapters[0].internalSecret = 'PRIVATE CHAPTER METADATA';
    source.chapters[0].media = {
      type: 'image',
      src: 'https://images.example.com/public.jpg',
      internalSecret: 'PRIVATE MEDIA METADATA',
    };
    source.milestones[0].internalSecret = 'PRIVATE MILESTONE METADATA';

    const published = toPublishedStory(source);
    const serialized = JSON.stringify(published);

    expect(serialized).not.toContain('PRIVATE RAW MESSAGE');
    expect(serialized).not.toContain('PRIVATE PERSONAL NOTE');
    expect(serialized).not.toContain('PRIVATE RELATIONSHIP HISTORY');
    expect(serialized).not.toContain('PRIVATE SHARE CONFIG');
    expect(serialized).not.toContain('PRIVATE CHAPTER METADATA');
    expect(serialized).not.toContain('PRIVATE MEDIA METADATA');
    expect(serialized).not.toContain('PRIVATE MILESTONE METADATA');
    expect(published.chapters[0]).not.toHaveProperty('internalSecret');
    expect(published.chapters[0].media).not.toHaveProperty('internalSecret');
    expect(published.milestones[0]).not.toHaveProperty('internalSecret');
  });

  test('includes a private quote only when the share-card opt-in is enabled', () => {
    const source = JSON.parse(JSON.stringify(DEMO_STORIES[0])) as any;
    source.rawMessage = 'A private quote shared with explicit consent.';
    source.personalNote = '';
    source.chapters.forEach((chapter: any) => { chapter.highlightedText = ''; });
    source.includePrivateOnShareCard = true;
    source.shareCard = { includePrivateQuote: true, customQuote: '' };

    const published = toPublishedStory(source);
    expect(published.shareCardQuote).toBe('A private quote shared with explicit consent.');
  });
});
