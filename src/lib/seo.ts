export const locales = ["sr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "sr";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://instafollowcheck.vercel.app"
).replace(/\/$/, "");
export const SITE_NAME = "FollowCheck";

export const isLocale = (v: string): v is Locale =>
  (locales as readonly string[]).includes(v);

type SeoEntry = {
  title: string;
  description: string;
  keywords: string[];
  ogLocale: string;
  faq: { q: string; a: string }[];
};

// The tool compares the followers and following lists from the Instagram
// export, so it shows who doesn't follow back, not who unfollowed and when.
// Keep titles, descriptions and FAQ consistent with that.
export const seo: Record<Locale, SeoEntry> = {
  en: {
    title: "Who Doesn't Follow You Back on Instagram – Free & Private | FollowCheck",
    description:
      "See who doesn't follow you back on Instagram. Free, private and fast: your file stays in your browser, no password or login required.",
    keywords: [
      "who doesn't follow me back instagram",
      "instagram follower checker",
      "instagram non-followers",
      "instagram followers analyzer",
      "instagram data export analysis",
    ],
    ogLocale: "en_US",
    faq: [
      {
        q: "Is FollowCheck free?",
        a: "Yes, FollowCheck is completely free to use.",
      },
      {
        q: "Do I need to enter my Instagram password?",
        a: "No. FollowCheck never asks for your password or login.",
      },
      {
        q: "Is my Instagram file uploaded anywhere?",
        a: "No. Your export is analyzed in your browser and is never uploaded or stored.",
      },
      {
        q: "Can FollowCheck show who unfollowed me?",
        a: "It shows who doesn't follow you back, based on your Instagram export. It can't tell when someone stopped following you.",
      },
    ],
  },
  sr: {
    title: "Ko te ne prati nazad na Instagramu? | FollowCheck",
    description:
      "Saznaj ko te ne prati nazad na Instagramu. Besplatno, privatno i brzo: tvoj fajl ostaje u browseru, bez lozinke i prijave.",
    keywords: [
      "ko me ne prati nazad na instagramu",
      "provera pratilaca instagram",
      "instagram pratioci",
      "instagram data export analiza",
      "ko me je otpratio na instagramu",
    ],
    ogLocale: "sr_RS",
    faq: [
      {
        q: "Da li je FollowCheck besplatan?",
        a: "Da, FollowCheck je potpuno besplatan.",
      },
      {
        q: "Da li treba da unesem lozinku za Instagram?",
        a: "Ne. FollowCheck nikada ne traži tvoju lozinku ni prijavu.",
      },
      {
        q: "Da li se moj Instagram fajl negde šalje?",
        a: "Ne. Tvoj export se analizira u tvom browseru i nikada se ne šalje niti čuva.",
      },
      {
        q: "Može li FollowCheck da pokaže ko me je otpratio?",
        a: "Pokazuje ko te ne prati nazad, na osnovu tvog Instagram exporta. Ne može da utvrdi kada je neko prestao da te prati.",
      },
    ],
  },
};