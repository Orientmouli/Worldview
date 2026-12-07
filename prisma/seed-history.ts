// Seeds a small, factually-careful starting set of Historical Archive topics.
// Content here sticks to well-established, uncontroversial facts (dates, founding
// members, treaty names) rather than disputed interpretation — Stage 4 is meant to
// be expanded with more topics and more nuance over time, not treated as finished.

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const topics = [
  {
    slug: "world-war-i",
    title: "World War I",
    category: "World Wars",
    summary:
      "A global war centred in Europe from 1914 to 1918, fought between the Allied Powers and the Central Powers, which redrew borders, ended four empires, and set the stage for the Second World War.",
    introduction:
      "World War I (1914–1918) was one of the deadliest conflicts in history, drawing in the world's major powers through a system of alliances. It began in the Balkans and expanded into a war fought across Europe, the Middle East, Africa, and at sea.",
    historicalBackground:
      "By the early 20th century, Europe was divided into two main alliance blocs: the Triple Entente (France, Russia, and the United Kingdom) and the Triple Alliance (Germany, Austria-Hungary, and Italy). Rising nationalism, military build-ups, and competition for colonies created deep tension, particularly in the Balkans, where Austria-Hungary and Russia both had strategic interests.",
    causes:
      "The immediate trigger was the assassination of Archduke Franz Ferdinand of Austria-Hungary by Gavrilo Princip, a Bosnian Serb nationalist, in Sarajevo on 28 June 1914. Austria-Hungary declared war on Serbia; Russia mobilised in Serbia's defence; Germany declared war on Russia and France; and Germany's invasion of Belgium brought Britain into the war. Underlying causes included alliance systems, militarism, imperial competition, and nationalism.",
    majorDevelopments:
      "The war settled into prolonged trench warfare on the Western Front (notably at Verdun and the Somme), while the Eastern Front saw more mobile but still devastating fighting between Russia and the Central Powers. The United States entered the war in 1917 after German unrestricted submarine warfare and the Zimmermann Telegram. Russia withdrew from the war after the 1917 Bolshevik Revolution, signing the Treaty of Brest-Litovsk in 1918. Germany requested an armistice, which took effect on 11 November 1918.",
    importantPersonalities: [
      { name: "Kaiser Wilhelm II", role: "Emperor of Germany", note: "Led Germany into and through most of the war." },
      { name: "Woodrow Wilson", role: "US President", note: "Brought the US into the war in 1917; later proposed the League of Nations." },
      { name: "Georges Clemenceau", role: "French Prime Minister", note: "Led France through the war's final years and the Paris Peace Conference." },
      { name: "Gavrilo Princip", role: "Assassin", note: "Killed Archduke Franz Ferdinand, triggering the July Crisis." },
    ],
    countriesInvolved: [
      { name: "Germany", note: "Central Powers; sought the war's end on terms other than total defeat but surrendered in 1918." },
      { name: "Austria-Hungary", note: "Central Powers; the empire dissolved at the war's end." },
      { name: "France", note: "Allied Powers; suffered enormous casualties on the Western Front." },
      { name: "United Kingdom", note: "Allied Powers; entered after Germany's invasion of Belgium." },
      { name: "Russia", note: "Allied Powers until the 1917 revolution forced it out of the war." },
      { name: "United States", note: "Entered the Allied side in 1917, tipping the balance decisively." },
    ],
    politicalEconomicConsequences:
      "The war killed an estimated 9–11 million soldiers and caused widespread civilian suffering. The Treaty of Versailles (1919) imposed heavy reparations and territorial losses on Germany. The Austro-Hungarian, Ottoman, German, and Russian empires all collapsed, giving rise to new states across Central Europe and the Middle East. The League of Nations was created to prevent future wars, though it lacked the power to stop the aggression that led to World War II.",
    presentDayRelevance:
      "The war's settlement is widely studied as a cautionary example of how punitive peace terms and unresolved nationalism can contribute to future conflict; many borders and political tensions in the Balkans and the Middle East trace back to decisions made at the war's end.",
    referencesFurtherReading: [
      { title: "Imperial War Museums — What Caused the First World War?", url: "https://www.iwm.org.uk" },
      { title: "The Treaty of Versailles, 1919 — primary text", url: "https://www.loc.gov" },
    ],
    events: [
      { title: "Assassination of Archduke Franz Ferdinand", description: "Gavrilo Princip assassinates the Austro-Hungarian heir in Sarajevo, triggering the July Crisis.", eventDate: "1914-06-28" },
      { title: "Outbreak of war", description: "Austria-Hungary declares war on Serbia; the alliance system draws in Russia, Germany, France, and Britain within weeks.", eventDate: "1914-07-28" },
      { title: "Battle of the Somme begins", description: "One of the bloodiest battles of the war on the Western Front.", eventDate: "1916-07-01" },
      { title: "United States enters the war", description: "The US joins the Allied Powers after German submarine warfare and the Zimmermann Telegram.", eventDate: "1917-04-06" },
      { title: "Armistice", description: "Germany signs an armistice, ending the fighting.", eventDate: "1918-11-11" },
      { title: "Treaty of Versailles signed", description: "Formal peace treaty imposing terms on Germany and redrawing European borders.", eventDate: "1919-06-28" },
    ],
  },
  {
    slug: "world-war-ii",
    title: "World War II",
    category: "World Wars",
    summary:
      "The deadliest conflict in human history, fought from 1939 to 1945 between the Axis powers and the Allied powers, ending with Allied victory and the emergence of the United States and Soviet Union as global superpowers.",
    introduction:
      "World War II involved the vast majority of the world's nations, split into the Allied and Axis powers, and was the deadliest conflict in history, with an estimated 70–85 million fatalities including the Holocaust.",
    historicalBackground:
      "The war's roots lie partly in the unresolved grievances and economic hardship following World War I, the Great Depression, and the rise of expansionist, totalitarian regimes in Germany, Italy, and Japan during the 1930s.",
    causes:
      "Germany, under Adolf Hitler and the Nazi Party, pursued territorial expansion in violation of the Treaty of Versailles, annexing Austria (1938) and the Sudetenland, then invading the rest of Czechoslovakia. The immediate cause of the European war was Germany's invasion of Poland on 1 September 1939, prompting Britain and France to declare war on Germany two days later. In the Pacific, Japan's expansion in China and Southeast Asia, and its attack on Pearl Harbor on 7 December 1941, brought the United States into the war.",
    majorDevelopments:
      "Germany rapidly conquered much of continental Europe by 1940–41. Germany invaded the Soviet Union in June 1941 (Operation Barbarossa), opening a massive Eastern Front. The US entered the war after Pearl Harbor. Major turning points included the Battle of Stalingrad (1942–43), the D-Day landings in Normandy (6 June 1944), and the island-hopping campaign in the Pacific. Germany surrendered in May 1945 (V-E Day) after Soviet and Allied forces closed in on Berlin. The United States dropped atomic bombs on Hiroshima and Nagasaki in August 1945, and Japan surrendered shortly after (V-J Day).",
    importantPersonalities: [
      { name: "Adolf Hitler", role: "Führer of Nazi Germany", note: "Led Germany's aggression and the Holocaust; died by suicide in April 1945 as Berlin fell." },
      { name: "Winston Churchill", role: "British Prime Minister", note: "Led Britain's wartime resistance from 1940." },
      { name: "Franklin D. Roosevelt", role: "US President", note: "Led the US through most of the war, dying in April 1945 before its end." },
      { name: "Joseph Stalin", role: "Soviet leader", note: "Led the USSR's defence and counteroffensive against Germany." },
      { name: "Hirohito", role: "Emperor of Japan", note: "Reigned over Japan through its wartime expansion and surrender." },
    ],
    countriesInvolved: [
      { name: "Germany", note: "Axis; defeated and divided into occupation zones in 1945." },
      { name: "Japan", note: "Axis; surrendered after the atomic bombings, later occupied by Allied forces." },
      { name: "United Kingdom", note: "Allied; resisted German invasion plans and fought across multiple theatres." },
      { name: "Soviet Union", note: "Allied from 1941; bore the largest share of Europe's military casualties." },
      { name: "United States", note: "Allied from December 1941; emerged as a global superpower." },
    ],
    politicalEconomicConsequences:
      "The war reshaped the global order: Europe was divided into Western and Soviet-aligned spheres, Germany and Berlin were split, and the United Nations was founded in 1945 to maintain international peace. The war's end also accelerated decolonisation movements across Asia and Africa and set the stage for the Cold War between the United States and the Soviet Union.",
    presentDayRelevance:
      "World War II's institutions — the UN, the Bretton Woods economic system, and NATO (founded shortly after) — still underpin international relations today, and its history remains central to debates about war crimes accountability, nuclear weapons policy, and European integration.",
    referencesFurtherReading: [
      { title: "United States Holocaust Memorial Museum", url: "https://www.ushmm.org" },
      { title: "Imperial War Museums — WWII overview", url: "https://www.iwm.org.uk" },
    ],
    events: [
      { title: "Germany invades Poland", description: "Marks the start of the war in Europe.", eventDate: "1939-09-01" },
      { title: "Operation Barbarossa", description: "Germany invades the Soviet Union, opening the Eastern Front.", eventDate: "1941-06-22" },
      { title: "Attack on Pearl Harbor", description: "Japan attacks the US naval base in Hawaii, bringing the US into the war.", eventDate: "1941-12-07" },
      { title: "D-Day", description: "Allied forces land in Normandy, opening a Western Front in Europe.", eventDate: "1944-06-06" },
      { title: "V-E Day", description: "Germany surrenders unconditionally, ending the war in Europe.", eventDate: "1945-05-08" },
      { title: "Atomic bombings of Hiroshima and Nagasaki", description: "The US drops atomic bombs on two Japanese cities.", eventDate: "1945-08-06" },
      { title: "V-J Day", description: "Japan surrenders, ending the Second World War.", eventDate: "1945-09-02" },
    ],
  },
  {
    slug: "cold-war",
    title: "The Cold War",
    category: "Cold War",
    summary:
      "A decades-long geopolitical standoff (roughly 1947–1991) between the United States and the Soviet Union and their respective allies, fought through proxy wars, an arms race, and ideological competition rather than direct conflict between the two superpowers.",
    introduction:
      "The Cold War was a sustained period of political and military tension between the capitalist United States and the communist Soviet Union, and their respective blocs of allies, lasting from the end of World War II until the Soviet Union's dissolution in 1991.",
    historicalBackground:
      "Wartime cooperation between the US and USSR against Nazi Germany broke down soon after 1945 over fundamentally opposed visions for postwar Europe: the US promoted liberal-democratic, market-based governments, while the USSR sought a buffer of allied communist states in Eastern Europe.",
    causes:
      "Mutual distrust deepened as the Soviet Union installed communist governments across Eastern Europe, and the US responded with the Truman Doctrine (1947, aid to countries resisting communism) and the Marshall Plan (economic aid to rebuild Western Europe). Winston Churchill's 1946 'Iron Curtain' speech captured the emerging division of Europe.",
    majorDevelopments:
      "Key episodes included the Berlin Blockade and Airlift (1948–49), the formation of NATO (1949) and the Warsaw Pact (1955), the Korean War (1950–53), the Cuban Missile Crisis (1962) — which brought the two superpowers close to nuclear war — the Vietnam War, and the ongoing nuclear arms race. Détente in the 1970s eased tensions somewhat before they rose again in the early 1980s. The Soviet Union's economic stagnation, the reform policies of Mikhail Gorbachev (glasnost and perestroika), the fall of the Berlin Wall in 1989, and the dissolution of the USSR in December 1991 brought the Cold War to an end.",
    importantPersonalities: [
      { name: "Harry S. Truman", role: "US President", note: "Articulated the containment policy toward Soviet expansion." },
      { name: "Joseph Stalin", role: "Soviet leader", note: "Established Soviet control over Eastern Europe after WWII." },
      { name: "John F. Kennedy", role: "US President", note: "Led the US through the Cuban Missile Crisis in 1962." },
      { name: "Nikita Khrushchev", role: "Soviet leader", note: "Led the USSR during the Cuban Missile Crisis and the early Space Race." },
      { name: "Ronald Reagan", role: "US President", note: "Pursued a military build-up and later engaged Gorbachev in arms-reduction talks." },
      { name: "Mikhail Gorbachev", role: "Soviet leader", note: "Introduced reforms that contributed to the Soviet Union's dissolution." },
    ],
    countriesInvolved: [
      { name: "United States", note: "Led the Western/NATO bloc." },
      { name: "Soviet Union", note: "Led the Eastern/Warsaw Pact bloc until its 1991 dissolution." },
      { name: "Germany", note: "Divided into West Germany (allied with the US) and East Germany (allied with the USSR) until reunification in 1990." },
      { name: "Cuba", note: "Soviet-aligned state 90 miles from the US; site of the 1962 missile crisis." },
      { name: "Korea", note: "Divided into North and South along Cold War lines after the 1950–53 war." },
    ],
    politicalEconomicConsequences:
      "The Cold War drove the nuclear arms race, the Space Race, and decades of proxy conflicts across Asia, Africa, and Latin America. Its end led to German reunification, the independence of former Soviet republics, and a unipolar period of US predominance during the 1990s.",
    presentDayRelevance:
      "Cold War-era institutions (NATO), alliances, and unresolved tensions (notably around Russia and its former Soviet neighbours, including Ukraine) continue to shape contemporary international relations.",
    referencesFurtherReading: [
      { title: "National Archives (US) — The Cold War", url: "https://www.archives.gov" },
      { title: "NATO — A Short History of NATO", url: "https://www.nato.int" },
    ],
    events: [
      { title: "Truman Doctrine announced", description: "The US commits to supporting countries resisting communist takeover.", eventDate: "1947-03-12" },
      { title: "Berlin Blockade begins", description: "The Soviet Union blocks Western access to West Berlin; the US and allies respond with an airlift.", eventDate: "1948-06-24" },
      { title: "NATO founded", description: "Twelve Western states sign the Washington Treaty, creating NATO.", eventDate: "1949-04-04" },
      { title: "Cuban Missile Crisis", description: "A 13-day confrontation over Soviet missiles in Cuba brings the superpowers to the brink of nuclear war.", eventDate: "1962-10-16" },
      { title: "Fall of the Berlin Wall", description: "East Germany opens its borders, and the Wall dividing Berlin comes down.", eventDate: "1989-11-09" },
      { title: "Dissolution of the Soviet Union", description: "The USSR formally dissolves into 15 independent states, ending the Cold War.", eventDate: "1991-12-26" },
    ],
  },
  {
    slug: "formation-of-the-united-nations",
    title: "Formation of the United Nations",
    category: "International Organisations",
    summary:
      "The United Nations was founded in 1945 by 51 states in the aftermath of World War II, replacing the League of Nations as the principal forum for international cooperation and collective security.",
    introduction:
      "The United Nations (UN) is an intergovernmental organisation founded to maintain international peace and security, develop friendly relations among nations, and promote social progress and human rights.",
    historicalBackground:
      "The League of Nations, founded after World War I, failed to prevent the aggression that led to World War II, exposing the need for a stronger, more broadly supported international body with mechanisms for collective action.",
    causes:
      "Allied leaders began planning a successor organisation during World War II itself. The 1941 Atlantic Charter (Roosevelt and Churchill) and the 1943 Declaration by United Nations set out early principles. The name and basic structure were worked out at the 1944 Dumbarton Oaks Conference, and the UN Charter was drafted and signed at the San Francisco Conference in 1945.",
    majorDevelopments:
      "The UN Charter was signed on 26 June 1945 by 50 of the 51 original member states (Poland signed later), and the UN formally came into existence on 24 October 1945. Its principal organs include the General Assembly, the Security Council (with five permanent members holding veto power: the US, UK, France, Soviet Union/Russia, and China), the Secretariat, the International Court of Justice, and the Economic and Social Council. The UN has since grown to 193 member states and created major agencies including UNICEF, the WHO, and UNHCR.",
    importantPersonalities: [
      { name: "Franklin D. Roosevelt", role: "US President", note: "An early advocate for the postwar organisation; died shortly before its founding." },
      { name: "Winston Churchill", role: "British Prime Minister", note: "Co-authored the Atlantic Charter with Roosevelt." },
      { name: "Trygve Lie", role: "First UN Secretary-General", note: "Served as the UN's first chief administrative officer from 1946." },
    ],
    countriesInvolved: [
      { name: "United States", note: "Hosted the founding San Francisco Conference; UN headquarters is in New York." },
      { name: "Soviet Union", note: "Founding permanent Security Council member." },
      { name: "United Kingdom", note: "Founding permanent Security Council member." },
      { name: "China", note: "Founding permanent Security Council member." },
      { name: "France", note: "Founding permanent Security Council member." },
    ],
    politicalEconomicConsequences:
      "The UN established a framework for international law, peacekeeping, humanitarian aid, and development that continues to operate today, although the Security Council veto has often limited its ability to act decisively in disputes involving the interests of a permanent member.",
    presentDayRelevance:
      "The UN remains the main forum for addressing global challenges including armed conflict, climate change, and humanitarian crises, and is frequently discussed alongside debates over Security Council reform.",
    referencesFurtherReading: [
      { title: "United Nations — History of the UN", url: "https://www.un.org/en/about-us/history-of-the-un" },
      { title: "UN Charter, full text", url: "https://www.un.org/en/about-us/un-charter" },
    ],
    events: [
      { title: "Atlantic Charter", description: "Roosevelt and Churchill set out postwar principles that influenced the UN's founding.", eventDate: "1941-08-14" },
      { title: "Dumbarton Oaks Conference", description: "Allied powers work out the basic structure of the proposed organisation.", eventDate: "1944-08-21" },
      { title: "San Francisco Conference", description: "Fifty nations negotiate and sign the UN Charter.", eventDate: "1945-04-25" },
      { title: "UN Charter signed", description: "The founding charter is signed, to take effect once ratified by the major powers.", eventDate: "1945-06-26" },
      { title: "United Nations established", description: "The UN Charter is ratified and the organisation formally comes into existence.", eventDate: "1945-10-24" },
    ],
  },
  {
    slug: "formation-of-nato",
    title: "Formation of NATO",
    category: "International Organisations",
    summary:
      "NATO (the North Atlantic Treaty Organization) was founded in 1949 by twelve Western nations as a collective-defence alliance against the perceived threat of Soviet expansion in Europe.",
    introduction:
      "NATO is a military and political alliance in which member states commit to mutual defence: under Article 5 of its founding treaty, an armed attack against one member is treated as an attack against all.",
    historicalBackground:
      "In the years after World War II, Western European states and the United States grew increasingly concerned about Soviet influence spreading across Eastern Europe, especially after events such as the 1948 communist takeover in Czechoslovakia and the Berlin Blockade.",
    causes:
      "Western leaders concluded that collective defence, backed by US military commitment, was necessary to deter Soviet aggression against Western Europe. This led to the negotiation of the North Atlantic Treaty, signed in Washington, D.C., on 4 April 1949.",
    majorDevelopments:
      "NATO's twelve founding members were the United States, Canada, the United Kingdom, France, Belgium, the Netherlands, Luxembourg, Norway, Denmark, Iceland, Portugal, and Italy. The alliance developed an integrated military command structure, particularly after the outbreak of the Korean War heightened fears of Soviet aggression. NATO expanded through the Cold War (adding Greece, Turkey, West Germany, and Spain) and considerably after 1991 to include many former Warsaw Pact and Soviet states in Central and Eastern Europe. Article 5 was invoked for the first time after the 11 September 2001 attacks on the United States.",
    importantPersonalities: [
      { name: "Harry S. Truman", role: "US President", note: "Signed the North Atlantic Treaty on behalf of the United States." },
      { name: "Ernest Bevin", role: "British Foreign Secretary", note: "A key architect of the alliance's early negotiations." },
      { name: "Lord Ismay", role: "First NATO Secretary-General", note: "Served from 1952, reportedly describing NATO's purpose as keeping 'Russia out, America in, and Germany down.'" },
    ],
    countriesInvolved: [
      { name: "United States", note: "Provides the alliance's largest military contribution and nuclear deterrent commitment." },
      { name: "United Kingdom", note: "Founding member and major military contributor." },
      { name: "France", note: "Founding member; withdrew from NATO's integrated military command in 1966 and rejoined it in 2009." },
      { name: "Russia", note: "Not a member; NATO's eastward expansion since 1999 is a recurring point of tension in Russia's foreign policy." },
    ],
    politicalEconomicConsequences:
      "NATO's formation deepened the division of Europe into opposing Cold War blocs and prompted the Soviet Union to form the rival Warsaw Pact in 1955. It has remained the central framework for transatlantic defence cooperation since.",
    presentDayRelevance:
      "NATO's role and expansion remain central to current European security debates, including its relationship with Russia and its response to the Russia-Ukraine conflict.",
    referencesFurtherReading: [
      { title: "NATO — Founding treaty (full text)", url: "https://www.nato.int/cps/en/natohq/official_texts_17120.htm" },
      { title: "NATO — A Short History of NATO", url: "https://www.nato.int" },
    ],
    events: [
      { title: "Berlin Blockade", description: "Soviet actions in Berlin accelerate Western plans for a collective-defence alliance.", eventDate: "1948-06-24" },
      { title: "North Atlantic Treaty signed", description: "Twelve founding members sign the treaty establishing NATO in Washington, D.C.", eventDate: "1949-04-04" },
      { title: "West Germany joins NATO", description: "West Germany's accession deepens Cold War division, prompting the Warsaw Pact's formation days later.", eventDate: "1955-05-09" },
      { title: "Article 5 invoked", description: "NATO invokes its mutual-defence clause for the first time, following the 9/11 attacks on the United States.", eventDate: "2001-09-12" },
    ],
  },
];

const relationships: [string, string][] = [
  ["world-war-i", "world-war-ii"],
  ["world-war-ii", "cold-war"],
  ["world-war-ii", "formation-of-the-united-nations"],
  ["cold-war", "formation-of-nato"],
  ["formation-of-the-united-nations", "formation-of-nato"],
];

async function main() {
  for (const t of topics) {
    const topic = await db.historicalTopic.upsert({
      where: { slug: t.slug },
      update: {},
      create: {
        slug: t.slug,
        title: t.title,
        category: t.category,
        summary: t.summary,
        introduction: t.introduction,
        historicalBackground: t.historicalBackground,
        causes: t.causes,
        majorDevelopments: t.majorDevelopments,
        importantPersonalities: t.importantPersonalities,
        countriesInvolved: t.countriesInvolved,
        politicalEconomicConsequences: t.politicalEconomicConsequences,
        presentDayRelevance: t.presentDayRelevance,
        referencesFurtherReading: t.referencesFurtherReading,
      },
    });

    for (const e of t.events) {
      await db.historicalEvent.upsert({
        where: { id: `${topic.id}-${e.eventDate}` },
        update: {},
        create: {
          id: `${topic.id}-${e.eventDate}`,
          topicId: topic.id,
          title: e.title,
          description: e.description,
          eventDate: new Date(e.eventDate),
        },
      });
    }
  }

  for (const [fromSlug, toSlug] of relationships) {
    const [from, to] = await Promise.all([
      db.historicalTopic.findUnique({ where: { slug: fromSlug } }),
      db.historicalTopic.findUnique({ where: { slug: toSlug } }),
    ]);
    if (!from || !to) continue;
    await db.topicRelationship.upsert({
      where: { fromTopicId_toTopicId: { fromTopicId: from.id, toTopicId: to.id } },
      update: {},
      create: { fromTopicId: from.id, toTopicId: to.id },
    });
  }

  console.log(`Seeded ${topics.length} historical topics.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
