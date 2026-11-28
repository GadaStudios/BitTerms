import { FaGithub, FaXTwitter, FaLinkedinIn } from "react-icons/fa6";
import { MdOutlineEmail } from "react-icons/md";

import { env } from "./env";

/**
 * Footer links. `labelKey` points at `messages/*.json` → `common.*` so the
 * accessible labels are translated while brand names stay untouched.
 */
const FOOTER_SOCIALS = [
  {
    labelKey: "email",
    icon: MdOutlineEmail,
    href: "mailto:" + env.contactEmail,
  },
  {
    labelKey: "github",
    icon: FaGithub,
    href: env.githubUrl,
  },
  {
    labelKey: "x",
    icon: FaXTwitter,
    href: env.twitterUrl,
  },
  {
    labelKey: "linkedin",
    icon: FaLinkedinIn,
    href: env.linkedinUrl,
  },
] as const;

const ABC_FILTERS = [
  "all",
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)),
  "#",
];

/** Visual-only data for the about cards; all copy lives in messages. */
const INTRO_VISUALS = [
  {
    illustration: "coinjoin",
    bgColor: "#F9FDE5",
    borderColor: "#D6FF0066",
    rotate: 2.83,
  },
  {
    illustration: "hash",
    bgColor: "#FFF8F0",
    borderColor: "#F7931B66",
    rotate: -3.33,
  },
  {
    illustration: "node",
    bgColor: "#EEF7FF",
    borderColor: "#3A9CFF66",
    rotate: 0.6,
  },
];

const SUPPORT_ICONS = ["✏️", "🎨", "🌐"];

export { FOOTER_SOCIALS, ABC_FILTERS, INTRO_VISUALS, SUPPORT_ICONS };
