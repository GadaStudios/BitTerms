export type TermListItem = {
  _id: string;
  name: string | null;
  slug: string | null;
  definition: string | null;
  technicalDefinition: string | null;
  illustration: string | null;
  audio: string | null;
  searchPopularity: number;
};

export type TopTerm = {
  _id: string;
  name: string;
  slug: string;
  searchPopularity: number;
};

export type RecentTerm = {
  _id: string;
  name: string;
  slug: string;
};
