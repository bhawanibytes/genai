import { removeStopwords, eng } from "stopword";

const STOPWORDS_LIST = [
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "if",
  "in",
  "into",
  "is",
  "it",
  "no",
  "not",
  "of",
  "on",
  "or",
  "such",
  "that",
  "the",
  "their",
  "then",
  "there",
  "these",
  "they",
  "this",
  "to",
  "was",
  "will",
  "with",
  "who",
  "his",
  "he",
];

const EN_STOPWORDS = new Set(STOPWORDS_LIST);

const segmenter = new Intl.Segmenter("en", { granularity: "word" });

interface TokenizeOptions {
  deleteStopWords?: boolean;
  stemmer?: Function | null;
}

export function tokenizeText(
  text: string,
  { deleteStopWords = true, stemmer = null }: TokenizeOptions = {},
) {
  // normalize the text
  // - NFKD (Decompose the precomposed characters in to actual character and acute accent)
  // - replace accent unicodes with empty string
  // - lowercase the text
  const normalized = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const tokens: string[] = [];

  // 2. Segment into clean word tokens
  for (const { segment, isWordLike } of segmenter.segment(normalized)) {
    // skip token that are not words
    if (!isWordLike || segment.length < 2) continue;
    // remove stop words if applicable
    if (deleteStopWords && removeStopwords([segment], eng).length === 0)
      continue;
    // optional stemming
    const token = stemmer ? stemmer(segment) : segment;

    if (token.length > 2) {
      tokens.push(token);
    }
  }
  return tokens;
}
