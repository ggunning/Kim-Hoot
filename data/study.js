// The reading section, one entry per topic. Everything the questions ask is
// covered here, or in the flashcards that the app makes from the questions.

export const TOPICS = [
  {
    id: 'start',
    name: 'Easy Start',
    line: 'New to North Korea? Begin here',
    sections: [
      ['Where and what it is', [
        'North Korea is a country in East Asia. China is to the north and South Korea to the south. Until 1945 the two Koreas were one country. The capital is Pyongyang.',
        'People speak Korean and write it in its own alphabet, which King Sejong introduced in the 1440s. The flag has a red star in a white circle. Winters are very cold.',
      ]],
      ['Three leaders, one family', [
        'Three men from one family have led the country: Kim Il Sung, then his son Kim Jong Il, then his grandson Kim Jong Un, who took over in 2011.',
        'Kim Jong Un has loved basketball since he was a boy. He often travels in a slow, armoured train. He met US president Donald Trump three times in 2018 and 2019.',
      ]],
      ['War and weapons', [
        'North and South Korea fought a war from 1950 to 1953. Today a heavily guarded border lies between them.',
        'North Korea has nuclear weapons and often fires test missiles into the sea. It shows off new ones at big military parades.',
      ]],
      ['Everyday life', [
        'Koreans eat kimchi, a spicy cabbage dish, almost every day. Taekwondo, with its high kicks, is popular too. At the mass games, huge crowds hold up coloured cards that make giant pictures.',
        'People are not free. Most can’t use the internet, and nobody may travel abroad without permission from the state.',
      ]],
    ],
    links: [
      ['North Korea on Wikipedia', 'https://en.wikipedia.org/wiki/North_Korea'],
    ],
  },
  {
    id: 'life',
    name: 'Life in North Korea',
    line: 'School, food and family in the “last dictatorship in the world”',
    sections: [
      ['The last dictatorship in the world?', [
        'North Korea is often called the last dictatorship in the world. That is not quite true. About 60 countries are ruled in an authoritarian way, which means that people can’t freely choose or criticise their government.',
        'But hardly any country is as strict as North Korea. One family has ruled since 1948, and power has passed from father to son twice. The state decides what people learn, watch and say, and often where they live and work.',
      ], { photo: 'photo-statues', caption: 'People bow to the statues of Kim Il Sung and Kim Jong Il. Many couples come here on their wedding day.', facts: [['3 out of 100', 'points for freedom, according to the organisation Freedom House in 2026'], ['Third from last', 'in a ranking of democracy in 167 countries and territories in 2025. Only Myanmar and Afghanistan come lower.']] }],
      ['How do we know all this?', [
        'Journalists can’t travel around North Korea freely, and visitors are usually shown the best places. So it’s hard to check what life is really like.',
        'What we know comes from people who have fled, from the United Nations, from satellite pictures, from a few surveys and from what the state itself says. These sources don’t always agree. Life can also be very different from one family to the next.',
      ], { photo: 'photo-lesson', caption: 'A modern classroom with toy robots. The United Nations says that many other schools have no electricity.' }],
      ['Going to school', [
        'Every child has to go to school for 12 years: one year of kindergarten, five years of primary school and six years of secondary school. Almost all children can read and write.',
        'School is free by law. But families often have to pay towards books, materials and repairs. Some poorer children stay at home because their parents can’t afford it.',
      ], { photo: 'photo-schoolway', caption: 'Pupils outside their school in the countryside' }],
      ['What children learn', [
        'Pupils have Korean, maths, science, music, sport and English, much like you. But there is one big extra subject: the lives of the Kims. Children learn that the leaders are heroes who look after everybody.',
        'Portraits of the leaders hang in every classroom. One man who fled remembers a classmate whose job it was to climb on a desk each morning and clean them with a special cloth.',
      ], { photo: 'photo-classroom', caption: 'The leaders look down from above the blackboard.', facts: [['684 hours', 'of lessons about the Kim family in five years of primary school, according to a South Korean study'], ['821 hours', 'of maths in the same five years']] }],
      ['Through the school year', [
        'School is about much more than lessons. These things come up again and again in reports.',
      ], { photo: 'photo-mural', caption: 'A picture at a school in Sinuiju. The words mean “Our General is the best”, and the rocket is North Korean.', day: [
        ['Every week', 'There is a criticism session. Children say what they did wrong and have to criticise a classmate too.'],
        ['16 February and 15 April', 'The birthdays of Kim Jong Il and Kim Il Sung. Children are given sweets, though reports say there have been fewer lately.'],
        ['Spring', 'Whole classes go to the countryside to help plant rice.'],
        ['6 June', 'The birthday of the Children’s Union, with sports days and games.'],
        ['Autumn', 'Back to the fields for the harvest.'],
        ['Holidays', 'Many pupils have to collect scrap metal, paper or rubber for the state.'],
      ] }],
      ['The red scarf', [
        'At about seven, all children join the Korean Children’s Union. They promise to be loyal, and they are given a red scarf and a badge. Their motto is “Always prepared!” At 14 they move on to the youth league.',
        'Nobody asks whether they want to join. Clubs for music, dance and sport can be fun and very good. But the mass games were hard work: a UN report from 2014 describes children training for months, for many hours a day.',
      ], { photo: 'photo-stage', caption: 'A children’s show in Pyongyang. The red scarves belong to the Children’s Union.' }],
      ['When children have to work', [
        '“For 40 days straight, we didn’t go to school. We just planted rice,” says Yusung, who later fled. Children are not paid for this work. The government says that it is part of their education.',
        'He also has good memories of that time, such as singing with his friends in the evening. Others had it much worse: the United Nations says that thousands of orphans and street children had to work in mines and other dangerous places.',
      ], { photo: 'photo-harvest', caption: 'Harvest on a farm near Wonsan. There are few machines, so many hands are needed.' }],
      ['What people eat', [
        'Families who are better off eat white rice. Many others mix it with maize or eat only maize. Kimchi, spicy fermented cabbage, goes with almost every meal. For most people, meat is something special.',
        'A popular snack is injo-gogi, which means “man-made meat”. It is made from what is left over when oil is pressed from soya beans, filled with rice and covered in chilli sauce. People invented it because they were hungry. Now many like the taste.',
      ], { photo: 'photo-chillies', caption: 'Chillies dry in the sun beside a village street. They are needed for kimchi.' }],
      ['Too little food', [
        'The United Nations says that three meals a day are a luxury for most people. In the famine of the 1990s, hundreds of thousands of people died or even more. Today nobody knows exact numbers, but many families still worry about food.',
        'That is why people grow vegetables wherever they can: beside the house and even on steep hills.',
      ], { photo: 'photo-garden', caption: 'Every metre counts: cabbage grows right up to the walls of this house.', facts: [['More than 4 in 10', 'people don’t get enough to eat, according to the UN'], ['About 1 in 6', 'children under five is too short for their age, because good food is missing']] }],
      ['Family life', [
        'Most families are small, with one or two children. Fathers must go to their state job, even if it pays almost nothing. So in many families it is the mother who earns the money, for example by selling food or clothes at a market.',
        'When sons finish school, most go into the army, and for a very long time. Reports say ten years for men and up to seven for women. During that time they hardly see their families.',
      ], { photo: 'photo-grandfather', caption: 'A walk in a park in Pyongyang' }],
      ['At home', [
        'In towns, most families live in blocks of flats. Portraits of Kim Il Sung and Kim Jong Il hang on the wall, and dusting them carefully shows loyalty.',
        'Power cuts are common, so some people put small solar panels on their balconies to run a lamp, a TV or a phone. Most homes are heated with coal or wood. In the countryside, many families fetch their water from a well or a pump.',
      ], { photo: 'photo-flats', caption: 'Blocks of flats in Pyongyang' }],
      ['City and countryside', [
        'Not everybody may live in the capital. Pyongyang is for people the state trusts. There are modern towers, restaurants, a zoo and water parks. In villages, life is much harder.',
        'Who is trusted depends partly on songbun, a ranking of families. What your grandparents did counts for you too. It can decide whether you go to university and what job you get. The government says that songbun doesn’t exist.',
      ], { photo: 'photo-village', caption: 'A village far from the capital' }],
      ['Getting around', [
        'Hardly any family has a car. People walk, cycle or take the bus. To travel to another province you need a permit. Leaving the country without permission is a crime.',
      ], { photo: 'photo-bike', caption: 'A bicycle is precious: it carries people, shopping and goods for the market.' }],
      ['Shops and markets', [
        'In the past the state handed out food and clothes. That system broke down in the 1990s, and people started their own markets, called jangmadang. Many young people have grown up with them. Lately the state has been taking back control, and many people are no longer allowed to trade.',
      ], { photo: 'photo-shop', caption: 'A shop on a model farm that tourists are shown' }],
      ['Free time, and what is forbidden', [
        'Children watch cartoons such as “Squirrel and Hedgehog”, in which brave animals fight enemies. Almost every home has a television, but it shows only state programmes. Millions of people have a phone, but it doesn’t connect to the internet that you know.',
        'Films, series and music from South Korea are strictly forbidden, and so is talking like South Koreans. People still share them in secret. The punishments are terrible: a video that became public in 2024 shows two 16-year-olds being sentenced to 12 years of hard labour for watching South Korean series. Some adults have even been executed.',
      ], { photo: 'photo-phone', caption: 'A phone in Pyongyang. The badge on the shirt shows a leader.' }],
      ['Children without a home', [
        'Some children have lost their parents or had to leave home because there was nothing to eat. They live on the streets and look for food at markets and stations. People call them kotjebi, “flower swallows”, because like the birds they are always searching for food.',
        'There were especially many during the famine of the 1990s. The UN says that their number rose again during the pandemic. The state puts many of them in homes.',
      ]],
      ['People like you and me', [
        'When people who have fled talk about their childhood, they don’t only speak of hunger and fear. They tell of first love, of singing and roasting maize with friends, and of a mother who cut her only egg in half so that both daughters had something for the school trip.',
        'So it helps to keep two things apart: the government, which takes away people’s freedom, and the 26 million people who live there, with the same wishes as you.',
      ]],
    ],
    links: [
      ['United Nations report on human rights, 2025', 'https://documents.un.org/api/symbol/access?s=A/HRC/60/58&l=en&t=pdf'],
      ['Human Rights Watch on North Korea', 'https://www.hrw.org/world-report/2026/country-chapters/north-korea'],
      ['Freedom House on North Korea', 'https://freedomhouse.org/country/north-korea/freedom-world/2026'],
      ['UN News on the 2017 survey of children', 'https://news.un.org/en/story/2018/06/1012592'],
      ['Yusung’s story, Liberty in North Korea', 'https://libertyinnorthkorea.org/blog/humans-of-north-korea-yusung'],
      ['Education in North Korea on Wikipedia', 'https://en.wikipedia.org/wiki/Education_in_North_Korea'],
      ['“Under the Sun”, a film about a girl in Pyongyang (German site)', 'https://www.bpb.de/mediathek/video/245969/im-strahl-der-sonne/'],
    ],
  },
  {
    id: 'kim',
    name: 'Kim Jong Un',
    line: 'Swiss schoolboy, basketball fan, supreme leader',
    sections: [
      ['From Bern to Pyongyang', [
        'Kim Jong Un is believed to have been born on 8 January, some time between 1982 and 1984. The outside world isn’t sure of the year. His mother, Ko Yong Hui, was a dancer born in Osaka, Japan.',
        'In the late 1990s he went to school near Bern in Switzerland, reportedly under the name Pak Un. Classmates remember a quiet boy who thought about basketball all day and adored Michael Jordan.',
        'His father, Kim Jong Il, died in December 2011. Kim Jong Un, still in his twenties, became leader. By July 2012 he held the rank of Marshal.',
      ]],
      ['The family', [
        'State media revealed in 2012 that he was married to Ri Sol Ju, a former singer. His younger sister, Kim Yo Jong, is one of the most powerful people in the country and writes its sharpest insults.',
        'His daughter appeared in public for the first time in November 2022, beside a Hwasong-17 missile. State media never name her. Dennis Rodman had told a newspaper in 2013 that he had held the Kims’ baby, “Ju Ae”. South Korea’s spy agency thinks that she has been chosen as his successor.',
        'Relatives can also be in danger. Kim had his uncle Jang Song Thaek executed in 2013. In 2017 his half-brother Kim Jong Nam was killed with VX nerve agent at Kuala Lumpur airport in Malaysia. North Korea denies that it was behind it.',
      ]],
      ['The Rodman friendship', [
        'Basketball star Dennis Rodman first flew to Pyongyang in 2013 with three Harlem Globetrotters and a VICE film crew. He called Kim a “friend for life”. On 8 January 2014 he sang “Happy Birthday” to him in front of a packed arena.',
      ]],
      ['Summits and gifts', [
        'Kim didn’t leave the country as leader until March 2018, when he took his armoured train to Beijing. A month later he became the first North Korean leader since the war to set foot in South Korea, when he met President Moon Jae-in at Panmunjom. He sent Moon two white Pungsan dogs.',
        'He met Donald Trump three times: in Singapore in June 2018, in Hanoi in February 2019, where talks broke down, and at the border in June 2019.',
        'He has since moved closer to Russia and China. He met Vladimir Putin at the Vostochny space centre in September 2023, and Putin gave him an Aurus limousine in 2024. In September 2025 he stood with Xi Jinping and Putin at a huge parade in Beijing.',
      ]],
      ['Big ideas at home', [
        'Kim likes grand projects. He opened the Masikryong ski resort around New Year 2014 and the Wonsan-Kalma beach resort in 2025.',
        'In 2015 he moved the country’s clocks back by 30 minutes to create “Pyongyang Time”, and in 2018 he moved them forward again. That April he went to a concert by South Korean pop stars, including Red Velvet.',
        'The mood changed at the start of 2024. Kim called South Korea a hostile state, gave up on peaceful reunification, and the Arch of Reunification in Pyongyang was torn down.',
      ]],
      ['Behind the parades', [
        'The stories can be funny, but life under Kim is not. A United Nations inquiry in 2014 found crimes against humanity, including prison camps, torture and executions. People can’t freely leave, vote or use the internet, and many don’t have enough to eat.',
      ]],
    ],
    links: [
      ['Kim Jong Un on Wikipedia', 'https://en.wikipedia.org/wiki/Kim_Jong_Un'],
      ['The UN inquiry into human rights', 'https://www.ohchr.org/en/hr-bodies/hrc/co-idprk/commission-inquiryon-h-rin-dprk'],
    ],
  },
  {
    id: 'family',
    name: 'Father & Grandfather',
    line: 'The Great Leader, the Dear Leader and a monster film',
    sections: [
      ['Kim Il Sung, the Great Leader', [
        'Kim Jong Un’s grandfather was born as Kim Song Ju on 15 April 1912, the day the Titanic sank. Japan ruled Korea at the time, and he became a guerrilla who fought against it. During the Second World War he served as an officer in the Soviet Red Army.',
        'He led North Korea from its founding in 1948 until he died of a heart attack in July 1994. Weeks before, he had met former US president Jimmy Carter to calm a nuclear crisis.',
        'In 1998 the constitution named him Eternal President, and since 2016 he and his son have been called “eternal leaders”. His birthday is the Day of the Sun, the biggest holiday of the year, and the Juche calendar counted 1912 as year 1.',
      ]],
      ['Juche and the monuments', [
        'His state ideology, Juche, is usually translated as self-reliance. The Juche Tower in Pyongyang is said to contain 25,550 blocks, one for each day of his first 70 years.',
        'On Mansu Hill stand bronze statues of Kim Il Sung and Kim Jong Il, about 22 metres tall. Both men lie embalmed in the Kumsusan Palace of the Sun. Adults traditionally wear a badge of the leaders over their hearts, and since 2024 some officials have worn one of Kim Jong Un.',
      ]],
      ['Kim Jong Il, the Dear Leader', [
        'The official story says that Kim Jong Il was born in a cabin on sacred Mount Paektu, under a double rainbow and a new star. Most historians think that he was born in the Soviet Union, where his father was with the army. The village of Vyatskoye near Khabarovsk is often named, but the exact place is disputed. His birthday, 16 February, is the Day of the Shining Star.',
        'His policy was called Songun, or “military first”. In June 2000 he met South Korea’s president Kim Dae-jung in Pyongyang, at the first summit between the two Koreas.',
        'During the 1990s a famine killed somewhere between several hundred thousand and over two million people. In North Korea it is known as the Arduous March.',
      ]],
      ['The film fan', [
        'Kim Jong Il loved cinema so much that in 1978 he had South Korean star Choi Eun-hee and her former husband, director Shin Sang-ok, kidnapped to make films for him. One of them was Pulgasari (1985), about a monster that eats metal. The couple escaped in Vienna in 1986.',
      ]],
      ['Tastes and tall tales', [
        'He was said to be afraid of flying, and once took his train all the way to Moscow. He reportedly spent a fortune on Hennessy cognac, and his sushi chef, a Japanese man who calls himself Kenji Fujimoto, later wrote books about him.',
        'One famous tale says he went round a golf course in 38 under par on his first try. In 2000 Madeleine Albright gave him a basketball signed by Michael Jordan.',
        'Both men have a flower. The Kimilsungia is an orchid and the Kimjongilia is a red begonia.',
      ]],
    ],
    links: [
      ['Kim Il Sung on Wikipedia', 'https://en.wikipedia.org/wiki/Kim_Il_Sung'],
      ['Kim Jong Il on Wikipedia', 'https://en.wikipedia.org/wiki/Kim_Jong_Il'],
      ['The kidnapped film-makers', 'https://en.wikipedia.org/wiki/Abduction_of_Shin_Sang-ok_and_Choi_Eun-hee'],
    ],
  },
  {
    id: 'geo',
    name: 'Geography',
    line: 'Volcanoes, a pyramid hotel and the world’s tensest border',
    sections: [
      ['The basics', [
        'The Democratic People’s Republic of Korea has about 26 million people, half as many as South Korea. The capital is Pyongyang, on the Taedong River. The second city is usually said to be Hamhung, near the east coast.',
        'The money is called the won and the airline is Air Koryo. The flag has a red star in a white circle on a red band, with blue stripes at the top and bottom.',
      ]],
      ['Borders', [
        'Three countries share a border with North Korea. China is to the north, along the Yalu and Tumen rivers. The busiest crossing joins Sinuiju to the Chinese city of Dandong. The border with Russia is only about 17 km long.',
        'To the south lies the Demilitarized Zone, 4 km wide and about 250 km long. Korea was first divided in 1945 along the 38th parallel. The border since 1953 crosses that line at an angle.',
        'The village of Kijong-dong, beside the border, flies its flag from a pole 160 metres tall.',
      ]],
      ['Mountains and coasts', [
        'Mountains and hills cover about 80% of the country, so farmland is scarce. The highest peak is Mount Paektu, a volcano of 2,744 metres on the Chinese border with Heaven Lake in its crater, about 2,190 metres above the sea. The Kumgang, or Diamond Mountains, are in the south-east.',
        'The Yellow Sea is to the west, where the 8 km West Sea Barrage closes off the mouth of the Taedong. To the east is the Sea of Japan, which Koreans call the East Sea, with the port and beaches of Wonsan. Rason, in the far north-east, is a special economic zone with ice-free ports.',
      ]],
      ['Sights of Pyongyang', [
        'The pyramid-shaped Ryugyong Hotel has 105 storeys. Work began in 1987 and it has never opened. The metro runs about 110 metres underground.',
        'The Rungrado 1st of May Stadium is one of the biggest in the world. It is home to the mass games, where thousands of children turn coloured cards to make giant pictures. The flipping cards in this game are inspired by them.',
      ]],
      ['Symbols and food', [
        'You’ll see Chollima everywhere: a winged horse that covers huge distances in a day. The national dog is the Pungsan, a white hunting dog from the north.',
        'Kaesong, near the border, was the capital of the old kingdom of Koryo, which gave us the name Korea. Pyongyang’s favourite dish is naengmyeon, cold buckwheat noodles in an icy broth.',
        'At night the country is almost completely dark from space, because there is so little electricity.',
      ]],
    ],
    links: [
      ['Geography of North Korea on Wikipedia', 'https://en.wikipedia.org/wiki/Geography_of_North_Korea'],
      ['Pyongyang on Wikipedia', 'https://en.wikipedia.org/wiki/Pyongyang'],
    ],
  },
  {
    id: 'nukes',
    name: 'Nuclear Programme',
    line: 'From a Soviet reactor to intercontinental missiles',
    sections: [
      ['How it began', [
        'The Soviet Union supplied North Korea’s first research reactor in the 1960s. It stands at Yongbyon, about 100 km north of Pyongyang, which is still the heart of the programme. A later reactor there makes plutonium.',
        'The network of A. Q. Khan, the Pakistani nuclear scientist, sold the North the technology for enriching uranium, the other route to a bomb.',
      ]],
      ['Deals that fell apart', [
        'In the Agreed Framework of 1994, North Korea froze its reactors in return for fuel oil and two new ones. In January 2002 George W. Bush put it in an “axis of evil” with Iran and Iraq. By the end of that year the deal was dead and the inspectors of the IAEA had been thrown out.',
        'In 2003 North Korea announced it was leaving the Non-Proliferation Treaty, which no other country has ever done. Six-Party Talks between the two Koreas, the US, China, Japan and Russia began the same year. The North blew up its Yongbyon cooling tower in 2008 as a sign of goodwill, then walked out of the talks in 2009 and threw the inspectors out again.',
      ]],
      ['Six tests', [
        'All six nuclear tests took place in tunnels at Punggye-ri: in 2006, 2009, 2013, twice in 2016, and in 2017. The UN answered the first one with sanctions, and many more have followed.',
        'The last test, in September 2017, was by far the biggest. North Korea said that it was a hydrogen bomb. Journalists watched the tunnels being blown up in May 2018, but some have been opened again.',
      ]],
      ['The missiles', [
        'It started with copies of the Soviet Scud. In 1998 a Taepodong rocket flew over Japan and caused alarm. In December 2012 the North put its first satellite into orbit, and in November 2023 a spy satellite, Malligyong-1.',
        'Many missiles are called Hwasong, the Korean name for Mars. The Hwasong-14, first tested on 4 July 2017, was its first ICBM, or intercontinental ballistic missile. The Hwasong-18 uses solid fuel, so it can be launched with little warning. The Hwasong-20 was shown off at a parade in October 2025.',
        'There are also Pukguksong missiles for submarines, and an underwater drone called Haeil, or “tsunami”.',
      ]],
      ['Rocket Man and after', [
        'At the United Nations in 2017 Donald Trump called Kim “Rocket Man”, and Kim called him a “dotard”. A year later they met in Singapore, but no deal to give up the weapons came of it.',
        'A law passed in 2022 calls the country’s nuclear status irreversible and allows nuclear weapons to be used first in some cases.',
      ]],
    ],
    links: [
      ['Weapons programme on Wikipedia', 'https://en.wikipedia.org/wiki/North_Korea_and_weapons_of_mass_destruction'],
      ['US Congress briefing paper', 'https://www.congress.gov/crs-product/IF10472'],
      ['Timeline from the Arms Control Association', 'https://www.armscontrol.org/factsheets/chronology-us-north-korean-nuclear-and-missile-diplomacy-1985-2022'],
    ],
  },
  {
    id: 'war',
    name: 'The Korean War',
    line: 'Three years of fighting that never officially ended',
    sections: [
      ['Invasion', [
        'After the Second World War, Korea was split at the 38th parallel. Kim Il Sung led the North and Syngman Rhee the South. With Joseph Stalin’s approval, Kim sent his army south on 25 June 1950, led by Soviet T-34 tanks. The South had no tanks at all.',
        'The United Nations voted to help South Korea. The Soviet Union could have used its veto, but it was boycotting meetings over China’s seat. President Truman sent US troops without asking Congress to declare war, and agreed with a reporter that it was a “police action”.',
      ]],
      ['Pusan, Inchon and the Yalu', [
        'By August, UN forces held only a corner of the country around the port of Pusan. In September their commander, General Douglas MacArthur, landed troops far behind the front at Inchon, and the war turned around.',
        'As UN forces neared the Yalu River, China sent in hundreds of thousands of soldiers under Peng Dehuai. It called them the People’s Volunteer Army. Mao Zedong’s eldest son was among those killed.',
        'In temperatures below −30 °C at the Chosin Reservoir, surrounded US Marines fought their way out to the sea.',
      ]],
      ['Stalemate', [
        'Seoul changed hands four times in under a year. MacArthur wanted to widen the war into China and disagreed with Truman in public, so Truman sacked him in April 1951.',
        'That same month the Gloucestershire Regiment made its stand at the Imjin River. Britain sent the third-largest force on the UN side, after South Korea and the US. In all, sixteen countries sent combat troops.',
        'In the sky, Soviet-built MiG-15s fought American F-86 Sabres over “MiG Alley”.',
      ]],
      ['The armistice', [
        'Dwight Eisenhower won the 1952 US election after promising “I shall go to Korea”. Stalin died in March 1953, and an armistice was signed at Panmunjom on 27 July 1953. Syngman Rhee refused to sign. There has never been a peace treaty.',
        'Millions of people had been killed, most of them civilians, and the front line ended close to where the war began.',
      ]],
      ['How it is remembered', [
        'Americans often call it the Forgotten War, though many know it from the TV comedy M*A*S*H. North Korea calls it the Fatherland Liberation War, teaches that the South and the US started it, and marks every 27 July as Victory Day.',
        'One hero of the US Marines was a small horse, Sergeant Reckless, who carried ammunition up the hills under fire. The spy ship USS Pueblo, which the North captured in 1968, is still on show in Pyongyang.',
      ]],
    ],
    links: [
      ['Korean War on Wikipedia', 'https://en.wikipedia.org/wiki/Korean_War'],
      ['The Battle of the Imjin River at the National Army Museum', 'https://www.nam.ac.uk/explore/battle-imjin'],
      ['Sergeant Reckless on Wikipedia', 'https://en.wikipedia.org/wiki/Sergeant_Reckless'],
    ],
  },
  {
    id: 'arts',
    name: 'Martial Arts',
    line: 'Iron fists, high kicks and a bull for the winner',
    sections: [
      ['Kyoksul, the soldiers’ art', [
        'Kyoksul is North Korea’s own combat style, taught to soldiers and secret agents. It uses mostly hard strikes and borrows from karate, boxing, wrestling and taekwondo. Where exactly it comes from is not certain.',
        'An Myong Jin, a former agent who fled the country, described how trainees hit concrete to harden their fists, and how some of them died. In the 1980s the armies of Poland and East Germany learned the style too.',
        'The action film Order No. 027 of 1986 made Kyoksul popular with young people. At a weapons show in 2021, soldiers broke bricks with their heads while Kim Jong Un clapped.',
      ]],
      ['A taekwondo of its own', [
        'Taekwondo means the way of foot and fist. Choi Hong Hi, once a general in South Korea, founded the International Taekwon-Do Federation (ITF) in Seoul in 1966. He fell out with his government, went into exile in Canada in 1972, and brought his style to North Korea in 1980. He died in Pyongyang in 2002.',
        'The Olympics use another style, called WT. In ITF sparring you may punch to the head, and in Olympic taekwondo you may not. The ITF has 24 patterns, one for each hour of the day.',
        'The patterns also follow politics. In the 1980s one was named after Juche, the state ideology. In 2024, after Kim Jong Un gave up on reunification, the pattern Tongil, or unification, was reportedly renamed Chang Hon.',
        'The Taekwon-Do Hall in Pyongyang opened in 1992. Teams from both Koreas performed together at the 2018 Winter Olympics. In December 2026 UNESCO put North Korea’s taekwondo on its heritage list.',
      ]],
      ['Ssirum, wrestling for a bull', [
        'Ssirum is traditional Korean wrestling. Both wrestlers hold on to a cloth sash, the satba, around the other’s waist and thigh, and try to bring each other to the ground. The winner traditionally gets a bull and rides on it.',
        'In 2018 it became the first entry on UNESCO’s heritage list that North and South Korea share.',
      ]],
      ['Stars of the ring', [
        'Rikidozan was born in what is now North Korea, did ssirum as a boy and became the father of professional wrestling in Japan. His pupil Antonio Inoki organised a wrestling show in Pyongyang in April 1995, with Muhammad Ali as guest of honour. The organisers claimed a crowd of 190,000 on the second day.',
        'Kye Sun Hui was only 16 when she won Olympic gold in judo in 1996. There had never been a younger Olympic judo champion.',
      ]],
    ],
    links: [
      ['Kyoksul on Wikipedia', 'https://en.wikipedia.org/wiki/Kyeok_Sul_Do'],
      ['The ITF on Wikipedia', 'https://en.wikipedia.org/wiki/International_Taekwon-Do_Federation'],
      ['Korean wrestling at UNESCO', 'https://ich.unesco.org/en/RL/traditional-korean-wrestling-ssirum-ssireum-01533'],
      ['The 1995 wrestling show on Wikipedia', 'https://en.wikipedia.org/wiki/Collision_in_Korea'],
    ],
  },
];
