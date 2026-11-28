import { CiImageOff } from "react-icons/ci";
import { RiFilePaper2Line } from "react-icons/ri";
import { PiChecks } from "react-icons/pi";
import { MdBlock } from "react-icons/md";
import { AiOutlineAudioMuted } from "react-icons/ai";
import type { StructureResolver } from "sanity/structure";

// https://www.sanity.io/docs/structure-builder-cheat-sheet

const TERM_LIST_FILTERS = {
  approved: "approved == true",
  missingIllustration: '!defined(illustration) || illustration == ""',
  awaitingApproval: "approved == false",
  missingAudio: '!defined(audio) || audio == ""',
} as const;

const termList = (
  S: NonNullable<Parameters<StructureResolver>[0]>,
  title: string,
  filter: string,
) =>
  S.documentTypeList("term").title(title).filter(filter);

/**
 * Studio structure. The item ids/titles must stay identical because notification
 * emails link to /studio/structure/terminology;awaitingApproval.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Terms CMS")
    .items([
      S.listItem()
        .title("Terminology")
        .icon(RiFilePaper2Line)
        .child(
          S.list()
            .title("Term Management")
            .items([
              // ALL TERMS
              S.listItem()
                .title("All Entries")
                .icon(RiFilePaper2Line)
                .child(S.documentTypeList("term").title("All Terms")),
              S.listItem()
                .title("Approved Entries")
                .icon(PiChecks)
                .child(termList(S, "Approved Entries", TERM_LIST_FILTERS.approved)),

              S.divider(),

              S.listItem()
                .title("Missing Illustration")
                .icon(CiImageOff)
                .child(
                  termList(S, "Missing Illustration", TERM_LIST_FILTERS.missingIllustration),
                ),
              S.listItem()
                .title("Awaiting Approval")
                .icon(MdBlock)
                .child(termList(S, "Awaiting Approval", TERM_LIST_FILTERS.awaitingApproval)),
              S.listItem()
                .title("Missing Audio")
                .icon(AiOutlineAudioMuted)
                .child(termList(S, "Missing Audio", TERM_LIST_FILTERS.missingAudio)),
            ]),
        ),
    ]);
