---
title: Indie Apps for Capsule Looks
description: A closer look at vibe-coded wardrobe apps on GitHub, Reddit and Hacker News, from choosing one piece to planning a week of outfits.
---

# Indie apps for capsule looks

_Checked 4 December 2026 · Companion to [Wardrobe software and startups](./wardrobe-software.md)_

**What else can I wear with this shirt?** Start with one piece and look for alternatives. **What can I leave out of the bag?** Start with a week of outfits and look for pieces that do several jobs. A tool can be good at one and poor at the other.

The closest examples are **ChromaCloset** for building around one piece, **CapsuleTravel** for turning a wardrobe into a daily lookbook, and **LugaFata** for recording what happened after the plan. One of the clearest accounts of how to choose the combinations came from [someone using a spreadsheet](#what-wearers-actually-tried).

See the [screen study](./apps/screen-study.md#indie-builders) for maker screenshots and notes on which tools expose a public demo.

## Which projects were vibe coded?

Four makers describe their own work as vibe coded. Six more name a coding assistant, AI builder or coding agents. Those are different claims. A model that suggests outfits tells us nothing about how the software was written.

| Project and source                                                                                                        | How the maker describes the build                                                           | How it makes looks                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [ChromaCloset](https://github.com/VathilaHerath/chromacloset)                                                             | Vibe coded through prompting and iteration                                                  | Lock one piece and rank combinations by colour and occasion. The matching rules run in the browser.                                         |
| [LugaFata](https://github.com/ishworgh/Lugafata)                                                                          | Vibe-coded learning project                                                                 | Keep required pieces while shuffling selected categories. Arrange a look by hand, duplicate it or mark it as worn.                          |
| [Vibed Closet](https://github.com/coffeec0der/vibed-closet)                                                               | The author says Claude wrote most of the additions to a personal fork                       | Shuffle outfits, make a packing list for a date range and track laundry after a wear.                                                       |
| [Layerly on Reddit](https://www.reddit.com/r/vibecoding/comments/1tbly00/vibe_coded_app_layerly/)                         | The maker describes learning to vibe code with Claude Code                                  | Combine the forecast with the temperature at which you feel comfortable. A trip plan produces looks and a packing list.                     |
| [CapsuleTravel](https://github.com/Ferid312/capsule-style-planner)                                                        | The repository identifies Lovable as the builder                                            | Choose a season, trip type and duration. See the selection as a packing checklist or as outfits by day.                                     |
| [Smart Closet](https://github.com/lboetzle/smart-closet/blob/master/WORKFLOW.md)                                          | The author documents Claude Code prompts, revisions and browser checks for a course project | Choose from clean, available clothes and explain the choice in terms of temperature and rain.                                               |
| [Travel Packing Optimizer](https://github.com/jf1shh/Travel-Packing-Optimizer)                                            | Jared Fisher credits AI coding agents. The standalone version is archived.                  | Its documentation describes planning around activities and laundry, then dropping optional items to fit the bag’s weight and volume limits. |
| [Wardrowbe on Hacker News](https://news.ycombinator.com/item?id=47190714)                                                 | The [repository](https://github.com/Anyesh/wardrowbe) credits Claude Code                   | Suggest a look from photographed clothes, weather and wear history. A self-hosted installation can use Ollama or a hosted model.            |
| [Tiloka on Reddit](https://www.reddit.com/r/ClaudeAI/comments/1sevmyw/i_built_an_app_with_claude_code_that_detects/)      | The author credits Claude Code                                                              | Extract pieces from photographs, preview them together on a person and propose a week of outfits. The input can include inspiration photos. |
| [Styl AI on Reddit](https://www.reddit.com/r/vibecoding/comments/1u0ta9v/my_first_base44_app_i_realized_most_of_us_only/) | The author identifies this as a first Base44 app                                            | Scan existing clothes and suggest combinations for different activities. The maker wanted to rediscover neglected clothes.                  |

The distinction matters even within a single project. [Libre Closet’s Show HN post](https://news.ycombinator.com/item?id=47350886) describes a self-hosted catalogue and outfit builder. In a [follow-up on Reddit](https://www.reddit.com/r/selfhosted/comments/1rg99n7/libre_closet_opensource_selfhosted_wardrobe/), a maintainer describes using Copilot with design and review by the team and explicitly rejects the vibe-coded label. The author of **Vibed Closet** applies it to the fork’s additions.

## What the generators actually do

These three examples follow the published code at the linked revisions. The results below are deductions from the selection rules. They have not been checked in a running copy of each app.

### CapsuleTravel rotates clothes by day

The [project brief](https://github.com/Ferid312/capsule-style-planner) describes a small, versatile packing list. The [selection function](https://github.com/Ferid312/capsule-style-planner/blob/9103693e1c47f407f8b07ec1c18d002599b950f9/src/lib/wardrobe.ts#L241-L278) filters clothes by season, puts the preferred level of formality first and takes a fixed number from each category. It then cycles through each list independently. It never compares the colours of two pieces.

For five days outside summer, with enough eligible clothes, the function selects four tops, three bottoms, two layers, two pairs of shoes and two accessories. The numbers below refer to positions in each list.

| Day | Top | Bottom | Layer | Shoes | Accessory |
| --- | --- | ------ | ----- | ----- | --------- |
| 1   | 1   | 1      | 1     | 1     | 1         |
| 2   | 2   | 2      | 2     | 2     | —         |
| 3   | 3   | 3      | 1     | 1     | 1         |
| 4   | 4   | 1      | 2     | 2     | —         |
| 5   | 1   | 2      | 1     | 1     | 1         |

**Thirteen pieces go on the packing list. Twelve appear in the looks.** Accessories appear every other day. Each time, the rotation has already come back to the first accessory. The second never gets worn in the plan. The same rotation always pairs the first layer with the first shoes and the second layer with the second shoes.

This is a useful way to read any claim about packing light. Trace each packed piece back to a day. Then check whether leaving it out would change a single outfit.

### ChromaCloset starts with a piece you want to wear

The [outfit generator](https://github.com/VathilaHerath/chromacloset/blob/74221e442f255ca3c480a8b6c8e01b9f37052d56/app.js#L322-L423) tries tops with bottoms and shoes. Lock a shirt and it skips every other top. It considers layers according to the setting, picks an accent to go with the shoes, ranks the results and displays up to eight.

There is a subtle choice in how it decides two looks are the same. It uses the first three pieces in each result. Without a layer those are the top, bottom and shoes. With a layer they become the layer, top and bottom. Two layered outfits that differ only in footwear can therefore collapse into one result.

Consider the [Everyday capsule](../learn/the-everyday-capsule.md). Trying the Burgundy shirt with three bottoms and two pairs of shoes gives six starting points. If the Navy bomber jacket stays on, a wearer comparing Black loafers with White sneakers could care most about the very difference that the filter hides.

### Smart Closet makes laundry part of the decision

The [availability rules](https://github.com/lboetzle/smart-closet/blob/661db1aedd26e95c77288eb9269490098f4bd619/app.js#L52-L84) exclude dirty clothes and anything worn less than two days ago. The remaining pieces compete on warmth and season, with a small random adjustment. The [build diary](https://github.com/lboetzle/smart-closet/blob/master/WORKFLOW.md) records how the author changed the rules after seeing repeated looks and too many laundry reminders.

The diary also records a cold, rainy trial. Confirming the outfit sent all five pieces to the wash, including the footwear. A jacket and a shirt can have very different care routines. A single rule for every category can make a small wardrobe appear to run out of clothes early.

## What wearers actually tried

### A blank cell means “I haven’t tried it”

In [How to get the most out of a capsule](https://www.reddit.com/r/capsulewardrobe/comments/1ms1dxu/how_to_get_the_most_out_of_a_capsule/), a member of r/capsulewardrobe put tops down one side of a spreadsheet and bottoms across the other. Each pair got one of three answers.

| Mark  | What the wearer knows        |
| ----- | ---------------------------- |
| 1     | I would wear these together. |
| 0     | I have ruled this pair out.  |
| Blank | I need to try them together. |

The author reported 124 base combinations from 32 pieces. They moved those pairs into a wardrobe app, copied looks to try layers and planned a separate pass for shoes. In the replies, another wearer described a pairing that worked in colour and shape but failed because of the fabrics.

The maker of **ClosetLog** joined the same discussion. Their app used past pairings and let someone swipe through possible partners for a piece. The original poster explained why a view based on saved outfits alone missed the point. They wanted to find pairings they had never thought to save.

That distinction changes how to read an empty outfit history. The Burgundy shirt appears in none of the Everyday capsule’s saved outfits. We have no record of which of its six basic combinations the wearer has tried or rejected.

### Does a swap preserve the rest of the capsule?

The maker of [Packlier](https://www.reddit.com/r/SideProject/comments/1x3u9a6/i_made_a_packing_app_for_people_who_actually_care/) describes building a travel capsule around a palette, forecast and bag size. A reader asked whether replacing one piece checks the new selection against both the other clothes and the available space. The public reply covered release timing and left that question open.

This is a stronger test than counting looks before a swap. One replacement can invalidate several days at once. A picture of the replacement alone cannot show what happened to the rest of the week.

## What surfaced on Hacker News

Alongside Wardrowbe and Libre Closet, three Show HN posts describe different ways to get a first outfit. The authors do not establish a coding method in these posts.

| Launch                                                                   | Starting point                                  | What the source tells us                                                                                                                                                                                                      |
| ------------------------------------------------------------------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Twelve70](https://news.ycombinator.com/item?id=43022856), February 2025 | Enter a menswear wardrobe and preferences.      | The maker describes matching by colour and style. One reader found inspiration but was unsure about daily use.                                                                                                                |
| [Springus](https://news.ycombinator.com/item?id=43796048), April 2025    | Start with photographs of outfits already worn. | In a [follow-up](https://news.ycombinator.com/item?id=43797406), the author separates finding a garment in a photo from recognising the same garment in another photo. Counting it twice would distort the size of a capsule. |
| [Outfits](https://news.ycombinator.com/item?id=47137303), February 2026  | Index only selected clothes.                    | The [project README](https://github.com/crnicholson/outfits) describes randomising that small selection each day. The person has already done the editing by choosing what goes in.                                           |

An earlier [Ask HN discussion](https://news.ycombinator.com/item?id=40840295) shows why these approaches appeal to different people. One respondent wanted the software to remember condition, laundry and recent wear while leaving personal style alone. Another questioned whether they would pay for recommendations at all. These are individual opinions from a small discussion.

## How to read the evidence

The search covered public GitHub repositories and build diaries, Reddit maker posts and wardrobe discussions, and the Hacker News index for Show HN and Ask HN. Search terms included _capsule wardrobe_, _outfit combinations_, _wardrobe_, _closet_, _packing_, _vibe coded_, _Claude Code_ and _Lovable_. Projects had to combine clothes into looks or explain how a wearer decided which combinations worked. Image filters and shopping catalogues alone fell outside that scope.

The ten projects in the first table have a published account of how they were built. The other examples give context. Code shows what a particular revision does. Launch posts describe the maker’s intentions at the time. A comment can reveal a problem worth investigating, but it cannot establish how common that problem is. Current availability, popularity and styling quality remain unverified.
