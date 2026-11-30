export type CategoryId = "memes" | "tvShows" | "news";

export interface TimelineMonth {
  month: string;
  images: string[];
}

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  shortLabel: string;
  image: string;
  accentColor: string;
  description: string;
}

export interface CaseStudyMilestone {
  id: string;
  threshold: number;
  heading: string;
  linkText: string;
  href: string;
  beforeText: string;
  afterText: string;
  /** Angle in degrees around the center ring (desktop orbital position) */
  angleDeg: number;
}

export interface TimelineInsight {
  id: string;
  text: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "memes",
    label: "In Trending Memes",
    shortLabel: "Memes",
    image: "/images/ass_11_img.png",
    accentColor: "#ff2400",
    description: "Viral moments from across the internet",
  },
  {
    id: "tvShows",
    label: "In Popular Streaming Titles",
    shortLabel: "Streaming",
    image: "/images/Group_2.png",
    accentColor: "#ff4b2b",
    description: "Binge-worthy hits released while you shipped",
  },
  {
    id: "news",
    label: "In Ridiculous Headlines",
    shortLabel: "Headlines",
    image: "/images/ass_1_img.png",
    accentColor: "#e11d48",
    description: "Unbelievable stories that actually made the news",
  },
];

export const MONTH_TICKS = [
  "Oct",
  "Sep",
  "Aug",
  "Jul",
  "Jun",
  "May",
  "Apr",
  "Mar",
  "Feb",
  "Jan",
  "Dec",
  "Nov",
  "Oct",
] as const;

export const TIMELINE_INSIGHTS: TimelineInsight[] = [
  {
    id: "intro",
    text: "Development timelines are astoundingly long when coding from scratch…",
  },
  {
    id: "1-2-months",
    text: "A whopping 80% of companies will fail to build an app in 1 to 2 months",
  },
  {
    id: "3-6-months",
    text: "61% of companies will take 3 to 6 months to build just a single app",
  },
  {
    id: "7-12-months",
    text: "18% of companies need at least 7 months to over a year to build a single app",
  },
];

export const CASE_STUDIES: CaseStudyMilestone[] = [
  {
    id: "lucro",
    threshold: 0.07,
    heading: "Relief for 2,000 small businesses in just 7 days",
    beforeText: "In the wake of COVID-19, ",
    linkText: "Lucro Commercial Solutions",
    href: "https://www.youtube.com/watch?v=oHFyzKw4sNE&list=PLxALhSwsaivxeWNJ0liej78_-ewUtjPRG&index=4",
    afterText: " quickly built a solution that processes government loan applications in minutes.",
    angleDeg: 215,
  },
  {
    id: "redipay",
    threshold: 0.12,
    heading: "A kickstart for RediPay",
    beforeText: "The FinTech startup ",
    linkText: "RediPay",
    href: "https://www.outsystems.com/case-studies/redipay-big-idea-business-launch/",
    afterText: " built 3 complex apps in 2 months, getting them to market in record time.",
    angleDeg: 192,
  },
  {
    id: "estafeta",
    threshold: 0.18,
    heading: "Pandemic-proof in 2.5 months",
    beforeText: "After having built a customer-facing app in just over 2 months with OutSystems, logistics giant ",
    linkText: "Estafeta",
    href: "https://www.outsystems.com/blog/posts/estafeta-thrived-through-covid-crisis/",
    afterText: " responded to COVID-19 with 6 new web applications.",
    angleDeg: 168,
  },
  {
    id: "dorel",
    threshold: 0.26,
    heading: "From zero experience to app in 3 months",
    beforeText: "",
    linkText: "Dorel Juvenile",
    href: "https://www.outsystems.com/case-studies/dorel-smart-car-seat-app/",
    afterText: " trained a team and built an app in 3 months that has the potential to save children’s lives.",
    angleDeg: 145,
  },
  {
    id: "axa",
    threshold: 0.34,
    heading: "Insurance portal launched in 3 months",
    beforeText: "",
    linkText: "AXA",
    href: "https://www.outsystems.com/case-studies/insurance-portal/",
    afterText: " launched a new insurance portal in half the time it would’ve taken using traditional methods.",
    angleDeg: 328,
  },
  {
    id: "thinkmoney",
    threshold: 0.54,
    heading: "A digital transformation in 6 months",
    beforeText: "",
    linkText: "thinkmoney",
    href: "https://www.outsystems.com/case-studies/thinkmoney-customer-centric-digital-transformation/",
    afterText: " launched a new customer onboarding process, a class-leading mobile app, and an entire online banking system.",
    angleDeg: 0,
  },
  {
    id: "oakland",
    threshold: 0.85,
    heading: "A whole city served with 8 apps in 12 months",
    beforeText: "The ",
    linkText: "City of Oakland",
    href: "https://www.outsystems.com/case-studies/oakland-transforms-city-services-residents/",
    afterText: " is ensuring that their city’s services are more easily available to all residents.",
    angleDeg: 32,
  },
];

export const SHARE_META = {
  url: "https://howfast.outsystems.com/",
  title: "How Fast Are You? | OutSystems",
  summary:
    "Has your app build been going since Baby Yoda became a meme? That's too long. Explore what you might have missed online, on TV and in the news this year while you were coding.",
  image: "/images/share_img_1.jpg",
  reportUrl: "https://www.outsystems.com/1/speed-change-app-dev/",
  demoUrl:
    "https://www.outsystems.com/schedule-demo/?utm_source=creature&utm_medium=referral&utm_campaign=na&utm_term=camp-gl&utm_content=infographic",
};

export const TIMELINE_DATA: Record<CategoryId, TimelineMonth[]> = {
  memes: [
    {
      month: "October",
      images: [
        "/images/assets/MEMES/OCT 21/Memes Oct 21-01.png",
        "/images/assets/MEMES/OCT 21/Memes Oct 21-02.png",
        "/images/assets/MEMES/OCT 21/Memes Oct 21-03.png",
      ],
    },
    {
      month: "September",
      images: [
        "/images/assets/MEMES/SEPT 21/Memes Sept 21-01.png",
        "/images/assets/MEMES/SEPT 21/Memes Sept 21-02.png",
      ],
    },
    {
      month: "August",
      images: [
        "/images/assets/MEMES/AUG 21/Memes Aug 21-01.png",
        "/images/assets/MEMES/AUG 21/Memes Aug 21-02.png",
        "/images/assets/MEMES/AUG 21/Memes Aug 21-03.png",
      ],
    },
    {
      month: "July",
      images: [
        "/images/assets/MEMES/JULY 21/Memes JULY 21-03.png",
        "/images/assets/MEMES/JULY 21/Memes JULY 21-04.png",
        "/images/assets/MEMES/JULY 21/Memes JULY 21-05.png",
      ],
    },
    {
      month: "June",
      images: [
        "/images/assets/MEMES/JUNE 21/Memes June-21-01.png",
        "/images/assets/MEMES/JUNE 21/Memes June-21-02.png",
      ],
    },
    { month: "May", images: [] },
    {
      month: "April",
      images: [
        "/images/assets/MEMES/APR 21/Memes-Apr-21-01-V2.png",
        "/images/assets/MEMES/APR 21/Memes-Apr-21-02.png",
        "/images/assets/MEMES/APR 21/Memes-Apr-21-03.png",
      ],
    },
    {
      month: "March",
      images: [
        "/images/assets/MEMES/MAR 21/Memes Mar 21-01.png",
        "/images/assets/MEMES/MAR 21/Memes Mar 21-02.png",
        "/images/assets/MEMES/MAR 21/Memes Mar 21-03.png",
      ],
    },
    {
      month: "February",
      images: [
        "/images/assets/MEMES/FEB 21/Memes Feb 21-01.png",
        "/images/assets/MEMES/FEB 21/Memes Feb 21-02.png",
        "/images/assets/MEMES/FEB 21/Memes Feb 21-03.png",
      ],
    },
    {
      month: "January",
      images: [
        "/images/assets/MEMES/JAN 21/Memes Jan-01.png",
        "/images/assets/MEMES/JAN 21/Memes Jan-05.png",
        "/images/assets/MEMES/JAN 21/Memes Jan-06.png",
      ],
    },
    {
      month: "December",
      images: [
        "/images/assets/MEMES/DEC 21/Memes Dec-02.png",
        "/images/assets/MEMES/DEC 21/Memes Dec-03.png",
        "/images/assets/MEMES/DEC 21/Memes Dec-04.png",
      ],
    },
    {
      month: "November",
      images: [
        "/images/assets/MEMES/NOV 20/memes-nov20.png",
        "/images/assets/MEMES/NOV 20/memes-nov20-1.png",
        "/images/assets/MEMES/NOV 20/13-November-2020.gif",
      ],
    },
  ],
  tvShows: [
    {
      month: "October",
      images: [
        "/images/assets/TV SHOWS/OCT 21/TV shows Oct 21-01.png",
        "/images/assets/TV SHOWS/OCT 21/TV shows Oct 21-02.png",
        "/images/assets/TV SHOWS/OCT 21/TV shows Oct 21-03.png",
      ],
    },
    {
      month: "September",
      images: [
        "/images/assets/TV SHOWS/SEPT 21/TV shows Sept 21-01.png",
        "/images/assets/TV SHOWS/SEPT 21/TV shows Sept 21-02.png",
        "/images/assets/TV SHOWS/SEPT 21/TV shows Sept 21-03.png",
      ],
    },
    {
      month: "August",
      images: [
        "/images/assets/TV SHOWS/AUG 21/TV shows Aug 21-01.png",
        "/images/assets/TV SHOWS/AUG 21/TV shows Aug 21-02.png",
        "/images/assets/TV SHOWS/AUG 21/TV shows Aug 21-03.png",
      ],
    },
    {
      month: "July",
      images: [
        "/images/assets/TV SHOWS/JUL 21/TV shows July 21-01.png",
        "/images/assets/TV SHOWS/JUL 21/TV shows July 21-02.png",
        "/images/assets/TV SHOWS/JUL 21/TV shows July 21-03.png",
      ],
    },
    {
      month: "June",
      images: [
        "/images/assets/TV SHOWS/JUNE 21/TV shows June 21-01.png",
        "/images/assets/TV SHOWS/JUNE 21/TV shows June 21-02.png",
        "/images/assets/TV SHOWS/JUNE 21/TV shows June 21-03.png",
      ],
    },
    { month: "May", images: [] },
    {
      month: "April",
      images: [
        "/images/assets/TV SHOWS/APR 21/TV-shows-Apr-21-01.png",
        "/images/assets/TV SHOWS/APR 21/TV-shows-Apr-21-02.png",
        "/images/assets/TV SHOWS/APR 21/TV-shows-Apr-21-03.png",
      ],
    },
    {
      month: "March",
      images: [
        "/images/assets/TV SHOWS/MAR 21/TV shows Mar 21-01.png",
        "/images/assets/TV SHOWS/MAR 21/TV shows Mar 21-02.png",
        "/images/assets/TV SHOWS/MAR 21/TV shows Mar 21-03.png",
      ],
    },
    {
      month: "February",
      images: [
        "/images/assets/TV SHOWS/FEB 21/TV shows Feb 21-01.png",
        "/images/assets/TV SHOWS/FEB 21/TV shows Feb 21-02.png",
        "/images/assets/TV SHOWS/FEB 21/TV shows Feb 21-03.png",
      ],
    },
    {
      month: "January",
      images: [
        "/images/assets/TV SHOWS/JAN 21/TV shows Jan-04.png",
        "/images/assets/TV SHOWS/JAN 21/TV shows Jan-05.png",
        "/images/assets/TV SHOWS/JAN 21/TV shows Jan-06.png",
        "/images/assets/TV SHOWS/JAN 21/TV shows Jan-07.png",
      ],
    },
    {
      month: "December",
      images: [
        "/images/assets/TV SHOWS/DEC 21/TV shows Dec-01.png",
        "/images/assets/TV SHOWS/DEC 21/TV shows Dec-02.png",
        "/images/assets/TV SHOWS/DEC 21/TV shows Dec-03.png",
      ],
    },
    {
      month: "November",
      images: [
        "/images/assets/TV SHOWS/NOV 20/streaming-nov20.png",
        "/images/assets/TV SHOWS/NOV 20/streaming-nov20-1.png",
        "/images/assets/TV SHOWS/NOV 19/TV-November-2019.png",
      ],
    },
  ],
  news: [
    {
      month: "October",
      images: [
        "/images/assets/NEWS/OCT 21/News Headline Oct 21_AC.png",
        "/images/assets/NEWS/OCT 21/News Headline Oct 21_Bats.png",
        "/images/assets/NEWS/OCT 21/News Headline Oct 21_Queen.png",
      ],
    },
    {
      month: "September",
      images: [
        "/images/assets/NEWS/SEPT 21/News Headline Sept 21_ARTIST.png",
        "/images/assets/NEWS/SEPT 21/News Headline Sept 21_Crypto.png",
        "/images/assets/NEWS/SEPT 21/News Headline Sept 21_Penguins.png",
      ],
    },
    {
      month: "August",
      images: [
        "/images/assets/NEWS/AUG 21/New Headline Aug 21_Duck.png",
        "/images/assets/NEWS/AUG 21/New Headline Aug 21_Parrot.png",
        "/images/assets/NEWS/AUG 21/New Headline Aug 21_Witch.png",
      ],
    },
    {
      month: "July",
      images: [
        "/images/assets/NEWS/JULY 21/New Headline July 21_Cakes.png",
        "/images/assets/NEWS/JULY 21/New Headline July 21_Parrot.png",
        "/images/assets/NEWS/JULY 21/New Headline July 21_Tom Hanks.png",
      ],
    },
    {
      month: "June",
      images: [
        "/images/assets/NEWS/JUNE 21/New Headline June 21_Cakes.png",
        "/images/assets/NEWS/JUNE 21/New Headline June 21_Parrot.png",
        "/images/assets/NEWS/JUNE 21/New Headline June 21_Tom Hanks.png",
      ],
    },
    { month: "May", images: [] },
    {
      month: "April",
      images: [
        "/images/assets/NEWS/APR 21/New-Headline-Apr-21_Beaver-v2.png",
        "/images/assets/NEWS/APR 21/New-Headline-Apr-21_Gaga.png",
        "/images/assets/NEWS/APR 21/New-Headline-Apr-21_Google.png",
      ],
    },
    {
      month: "March",
      images: [
        "/images/assets/NEWS/MAR 21/New Headline Mar 21_1.png",
        "/images/assets/NEWS/MAR 21/New Headline Mar 21_2.png",
        "/images/assets/NEWS/MAR 21/New Headline Mar 21_3_v3.png",
      ],
    },
    {
      month: "February",
      images: [
        "/images/assets/NEWS/FEB 21/New Headline Feb 21_Cakes.png",
        "/images/assets/NEWS/FEB 21/New Headline Feb 21_Parrot.png",
        "/images/assets/NEWS/FEB 21/New Headline Feb 21_Tom Hanks.png",
      ],
    },
    {
      month: "January",
      images: [
        "/images/assets/NEWS/JAN 21/New Headline Jan.png",
        "/images/assets/NEWS/JAN 21/New Headline Jan-1.png",
        "/images/assets/NEWS/JAN 21/New Headline Jan-2.png",
      ],
    },
    {
      month: "December",
      images: [
        "/images/assets/NEWS/DEC 21/New Headline Dec.png",
        "/images/assets/NEWS/DEC 21/New Headline Dec-1.png",
        "/images/assets/NEWS/DEC 21/New Headline Dec-2.png",
      ],
    },
    {
      month: "November",
      images: [
        "/images/assets/NEWS/NOV 20/news-nov20_amazon.png",
        "/images/assets/NEWS/NOV 20/news-nov-20-1.png",
        "/images/assets/NEWS/NOV 20/trump-nov20.png",
        "/images/assets/NEWS/NOV 20/train-nov20.png",
      ],
    },
  ],
};

