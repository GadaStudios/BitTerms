import { MdOutlineBrandingWatermark } from "react-icons/md";
import { defineField, defineType } from "sanity";

/** Ensures a slug is unique within a language (drafts excluded). */
function slugIsUniqueInLanguage(
  value: string,
  context: {
    document?: { _id?: string; language?: string };
    getClient: (opts: { apiVersion: string }) => {
      fetch: (query: string, params: Record<string, unknown>) => Promise<unknown>;
    };
  },
) {
  const doc = context as { _id?: string; language?: string } | undefined;
  const language = doc?.language ?? "en";
  const currentId = doc?._id;
  const id = currentId?.replace(/^drafts\./, "");
  const draft = id ? `drafts.${id}` : "";
  const published = id ?? "";
  const query = `count(*[_type == "term" && slug.current == $slug && language == $language && !(_id in [$draft, $published])]) == 0`;

  return context
    .getClient({ apiVersion: "2025-02-19" })
    .fetch(query, { slug: value, language, draft, published }) as Promise<boolean>;
}

export const termsType = defineType({
  name: "term",
  title: "Term",
  type: "document",
  icon: MdOutlineBrandingWatermark,
  fields: [
    defineField({
      name: "language",
      title: "Language",
      type: "string",
    }),
    defineField({
      name: "name",
      title: "Name of Term",
      type: "string",
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
        maxLength: 96,
        isUnique: slugIsUniqueInLanguage,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "audio",
      title: "Audio File",
      type: "file",
      options: {
        accept: "audio/*",
      },
    }),
    defineField({
      name: "author",
      title: "Full Name",
      type: "string",
    }),
    defineField({
      name: "approved",
      title: "Approved",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "definition",
      title: "Simplified Definition",
      type: "text",
    }),
    defineField({
      name: "technicalDefinition",
      title: "Technical Definition",
      type: "text",
    }),
    defineField({
      name: "illustration",
      title: "Illustration",
      type: "image",
    }),
    defineField({
      name: "searchPopularity",
      title: "Search Popularity",
      type: "number",
      description: "How often this term is searched",
      initialValue: 0,
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: "Approved, Newest First",
      name: "approvedDesc",
      by: [
        { field: "approved", direction: "desc" },
        { field: "_createdAt", direction: "desc" },
      ],
    },
    {
      title: "Pending Approval",
      name: "pendingFirst",
      by: [
        { field: "approved", direction: "asc" },
        { field: "_createdAt", direction: "desc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "author",
      approved: "approved",
      audio: "audio",
      media: "illustration",
      language: "language",
    },
    prepare({ title, subtitle, approved, audio, media, language }) {
      const status = approved ? "Approved" : "Pending";
      const audioStatus = audio ? "Has Audio" : "No Audio";

      return {
        title: language ? `${title} - ${language}` : title,
        subtitle: `${subtitle || "No author"} • ${status} • ${audioStatus}`,
        media,
      };
    },
  },
});
