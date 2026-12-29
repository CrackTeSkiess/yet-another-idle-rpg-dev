const dialogues = {
    //VILLAGE ELDER
    "elder description": "You see an older man with white hair, but with a still strong posture as if still ready to fight if need be. He eyes you with curiosity.",
    "mofu#elder description": "You see an older man with curly white hair and dull, heavy horns. Despite his years, he stands with a strong posture, ready to ram any threat to the village. He eyes you with curiosity.",
    "elder hello": "Hello?",
    "elder hello answ": "Hello. Glad to see you got better",
    "elder head hurts": "My head hurts.. What happened?",
    "elder head hurts answ": "Some of our people found you unconscious in the forest, wounded and with nothing but pants, so they brought you to our village. "
            + "It would seem you were on your way to a nearby town when someone attacked you and hit you really hard in the head.",
    "elder where": "Where am I?",
    "elder where answ": "Some of our people found you unconscious in the forest, wounded and with nothing but pants, so they brought you to our village. "
            + "It would seem you were on your way to a nearby town when someone attacked you and hit you really hard in the head.",
    "elder remember": "I don't remember how I got here, what happened?",
    "elder remember answ": "Some of our people found you unconscious in the forest, wounded and with nothing but pants, so they brought you to our village. "
            + "It would seem you were on your way to a nearby town when someone attacked you and hit you really hard in the head.",
    "elder who": "Who are you?",
    "elder who answ": "I'm the unofficial leader of this village. If you have any questions, come to me.",
    "elder stranger": "Hello. I'm not from around here.",
    "elder stranger answ": "So I see. Not many travellers come this way, and fewer still with that look about them, as if they didn't quite know where they were going. "
            + "*[He glances at the hourglass at your belt]* If you mean to stay a while, there's work: the fields are full of wolf rats. Kill a few, and you'll be stronger for it, and the village will owe you.",
    "elder deja vu": "I know. You found me in the forest, and you want me to clear the fields of wolf rats before I go anywhere.",
    "elder deja vu answ": "...I haven't said a word of that yet. You have the look of someone who has already lived through this day. "
            + "Well, if you already know, there's no point in me repeating myself. The fields are yours, and there's a spare weapon for you if you want one.",
    "elder hourglass": "There was this cracked hourglass sewn into my pants. Do you know what it is?",
    "elder hourglass answ": "Never seen anything like that. Strange, it almost looks as if the sand was flowing upwards... "
            + "Whatever it is, someone clearly didn't want you to lose it, so I would keep it close if I were you.",
    "elder wolf raid": "About the wolves last night...",
    "elder wolf raid answ": "I saw you at the fences, holding them back until the last one ran off into the forest. Without you, we would have lost half the herd, "
            + "and maybe more than that. The village doesn't have much, but take this, you've earned it.",
    "elder leave 1": "Great... Thank you for help, but I think I should go there then. Maybe it will help me remember more.",
    "elder leave 1 answ": "Nearby lands are dangerous and you are still too weak to leave. Do you plan on getting ambushed again?",
    "elder need to": "But I want to leave",
    "elder need to answ": "You first need to recover, to get some rest and maybe also training, as you seem rather frail... Well, you know what? Killing a few wolf rats could be a good exercise. "
                    +"You could help us clear some fields of them, how about that? I can provide you with some spare weapon, I believe",
    "elder starting gear": "About the spare weapon...",
    "elder starting gear answ": "Yes? What kind would you prefer? A dagger, a sword, a spear? Or maybe an axe or a hammer? The last two might be a bit too slow to swing, but it's all up to you.",
    "elder dagger": "I would like a dagger, being fast seems to be the best choice",
    "elder sword": "I would like a sword, for a good swing speed and decent damage",
    "elder spear": "I would like a spear, for perfect balance between the two",
    "elder axe": "I would like an axe, for solid damage from every strike",
    "elder hammer": "I would like a hammer, for devastating attacks even if it's very slow",
    "elder none": "I think I prefer fighting with no weapon",
    "elder weapon answ": "Here it is, good luck! And remember that you don't need to stick to it forever",
    "elder weapon none answ": "No weapon? That doesn't sound like a good idea, but it is your choice as I said...",
    "elder eq": "Is there any way I could get a better weapon and proper clothes?",
    "elder eq answ": "We don't have anything more to spare, but you can check out our market. Just go over there *[points a direction]*, then turn right. It's nowhere near what you can find in a town, but people always have some gear, food, and other useful stuff to sell. "
                    +"If you need money, try selling some rat remains there. Fangs, tails or pelts, people will buy them all. I have no idea what they do with this stuff...",
    "elder leave 2": "Can I leave the village?",
    "elder leave 2 answ":  "We talked about this, you are still too weak",
    "elder money": "Are there other ways to make money?",
    "elder money answ": "You could help us with some fieldwork. I'm afraid it won't pay too well.",
    "elder rats": "Are wolf rats a big issue?",
    "elder rats answ": "Oh yes, quite a big one. Not literally, no, though they are much larger than normal rats... "
                    +"They are a nasty vermin that's really hard to get rid of. And with their numbers they can be seriously life-threatening. "
                    +"Only in a group though, a single wolf rat is not much of a threat",
    "elder cleared 1":  "I cleared the field, just as you asked me to",
    "elder cleared 1 answ": "You did? That's good. How about a stronger target? Nearby cave is just full of this vermin. Try yourself against whatever occupies the frontal room, and then also the deeper parts. "
                    +"Before that, maybe get some sleep? Some folks prepared that shack over there for you. It's clean, it's dry, and it will give you some privacy. "
                    +"Oh, and before I forget, our old craftsman wanted to talk to you.",
    "elder cleared 1 alt":  "I cleared the field, just as you asked me to",
    "elder cleared 1 alt answ": "You did? That's good. How about a stronger target? Nearby cave is just full of this vermin. Try yourself against whatever occupies the frontal room, and then also the deeper parts. "
                    +"Before that, maybe get some sleep? Some folks prepared that shack over there for you. It's clean, it's dry, and it will give you some privacy. ",
    "elder leave 3": "Can I leave the village?",
    "elder leave 3 answ":  "You still need to get stronger.",
    "elder room clear": "I dealt with some rats in the cave, but is there anything else to help with before I go deeper?",
    "elder room clear answ": "Ahh, good to hear you are making progress. Let me think... Could you check on the eastern mill? I'm a bit worried if the two kids running it can manage everything by themselves.",
    "elder cave clear":  "I cleared the cave. Most of it, at least",
    "elder cave clear answ": `Then I can't call you "too weak" anymore, can I? You are free to leave whenever you want, but still, be careful. You might also want to ask the guard for some tips about the outside. She used to be an adventurer.`,
    "elder leave 4": "Can I leave the village?",
    "elder leave 4 answ": "You are strong enough, you can leave and come whenever you want.",
    "elder about guard": "So what's the story of that village guard girl?",
    "elder about guard answ": "Mhm... She left the village as but a kid, looking to become a famous adventurer. She returned over a decade later, covered in scars and unwilling to speak of what she went through."
                                +" It's a pity that she never gained the fame she dreamt of, but at least she became strong enough to keep her home safe. Even that aside, I'm glad she came back. Many leave looking for better lives and"
                                +" we never hear from them again.",
    "elder tunnel": "I found an even deeper tunnel in the cave",
    "elder tunnel answ": "The what? I have a very bad feeling about this... You better avoid it until you get better equipment and a solid shield, I can bet it's gonna be a lot more dangerous.",
    "elder training": "I think I went far enough with basic training, do you have any other suggestions?",
    "elder training answ 1": "You did? Well, let me think... You could try swimming in the river nearby if you haven't done that yet, just remember not to do it in cold weather. Or you could try some wall climbing, but be sure to start with low heights to be safe.",
    "elder training answ 2": "You did? Well, let me think... Swimming in the river nearby would be a good exercise, but it's mostly frozen now in winter. You could try some wall climbing though, but be sure to start with low heights to be safe.",
	"elder crab rumors": "I had overheard some villagers talking about an enormous crab nest.", //crab start
	"elder crab rumors answ": "That seems to have become the rumor of the week. Somebody found a fisherman unconscious in the forest a few weeks ago. He's recovering even now. "
                +"His wounds weren't too severe, but they must have gotten infected, because he's been in a fever ever since we found him. In his delirium, he was murmuring something about enormous crab nests. We haven't seen anything nearby, but... "
                +"This isn't the first I've heard of crab infestations along the river. Every few decades, their population undergoes a great boom, only to recede the following year.",
	"elder crab where": "The fisherman was found in the forest?",
	"elder crab where answ": "The river that you see flowing through our village spans a great deal of the forest, and some of the fishermen swear they have better catches out in the woods where it's quieter. "
                +"As I understand it, the fisherman was found by a farmhand taking one of the horses out for a ride in the woods. The farmhand didn't mention seeing any rivers nearby, so we don't know if that's where he was injured.",
	"elder crab hunt": "I want to search for this enormous crab nest, they could be a danger to the village.",
	"elder crab hunt answ": "The guards can handle any crabs that get near the village. And beside, you... "
                +"\n*[The village elder trails off while looking you over, silently staring for a moment before speaking]*\n " //The elder is realizing that this isn't about protecting the village, it's about exploring the world and finding their place in it
                +"It's clear you are much stronger than when you were first brought to recover under my care. "
                +"I will not try to convince you otherwise, I can see the determination in your eyes. You have my blessing. But know this: there are dangers in the wilderness that no training can ready you for. "
                +"If your current weapon, armor, or method of attack isn't working, it's much better to run away, reassess, and recover your strength instead of unnecessarily risking your life. "
                +"Please, be cautious. And consider checking with the village market to get some medicine and supplies. There's no telling how long your journey will take, or what challenges you will face on it. "
                +"No matter how far you go, just remember that you always have a home in this village.",
	"elder other work": "I think I had enough farming for a while, is there any other work to be done around here?",
    "elder other work answ": "Is that so? Oh, I'm sure there's something... Ah, actually, now that I think about it, there are a few projects I wanted done, but it would be best to "
                            +"to go about them in order. So, first things first... Well, it's not exactly farming, so I hope you will be okay helping dig out a melioration channel.",
    "elder finished digging": "I finished digging",
    "elder finished digging answ": "Oh? That's good, good. Here is your pay, and let me know when you are ready for more work.",
    "elder other work 2": "So what else did you have for me to do? More digging?",
    "elder other work 2 answ": "No, no, no more digging, I believe. There is however something very important. See, we don't really have any good way of crossing the river and while it "
                            +"may seem calm and safe to walk across, it becomes very dangerous after strong rain. We already tried making small bridges, but they wouldn't withstand "
                            +"the current when river is swollen. So... Our dear craftsman came up with a much better and solid project. He estimated we would need... What was it? 100 wooden logs for the deck of the bridge and 500 stone bricks for "
                            +"bridge pillars. I know it might seem too ambitious for our community, but it's intended to stand long enough so that future generations will still benefit from it. "
                            +"We already have a group of volunteers for the work and our craftsman will lead it, so all that's needed is for you to get us the materials and then lend some help with construction. "
                            +"If you haven't spoken with him yet, please do it soon, he will explain to you how to gather and use all kinds of materials.",
    "elder bridge materials": "What exact materials do I need for the bridge and where can I get them from?",
    "elder bridge materials answ": "Oh, of course, I should have explained it, shouldn't I? Craftsman said that regular average wood would be the best, being neither too weak nor hard to work with. You can "
                            +"gather this kind of stuff somewhere deeper in the forest, I'm sure. As for stone bricks, there's a spot near the cave entrance, just a bit to the north, where we used to mine "
                            +"for raw stone for construction, it will be perfect for this",
    "elder leave for materials materials": "So, if I need to get wood from the forest, then can I leave the village?",
    "elder leave for materials materials answ": "I can't deny that you have a good point here, but no, I can't allow that until I can trust you are strong enough to resume traveling",
    "elder bridge finished": "The bridge is finished",
    "elder bridge finished answ": "Yes, I saw and heard enough to notice. Wonderful work, I'm really thankful for your help. Here, this is for you.",
    "elder dragonflies": "With bridge completed, what's next?",
    "elder dragonflies answ": "Some villagers already tried working on the old buildings on the other side of the river and reported problems with huge dragonflies, and those even seem to have some kind of poison. Could you try dealing with them?",
    "elder dragonflies killed": "I destroyed dragonflies in the vicinity, but there might be more nests further away",
    "elder dragonflies killed answ": "That's good enough, I doubt it would be possible to exterminate them, just like the rats won't ever completely leave.",
    "elder further work": "Are there more projects now that dragonflies are gone?",
    "elder further work answ": "Not yet, but hopefully soon.",
    "elder amulet": "Why are you looking at me like that?",
    "elder well": "Someone carved marks on the stones of the old well. Do you know what they mean?",
    "elder well answ": "*[The old man smiles]* You have sharp eyes. Those marks are older than me, older than my grandfather. They say the village was built over "
                     +"a vault, back when this land belonged to someone else, and the well was its door. Nobody has gone down there in my lifetime, mind you: the water is cold and deep, "
                     +"and the stories say the cave in the hills is one end of the same old tunnels. Leave it be, if you value your life.",
    "elder chronicle": "You said you had a book to show me?",
    "elder chronicle answ": "Ah, yes. *[He takes a thick, worn book from the shelf, and blows the dust off it]* The village chronicle. Every elder before me wrote in it: "
        +"the good harvests, the floods, the winters that took too many of us. I wrote a few pages about you, I hope you don't mind. "
        +"Take it, read it. The old ones knew a lot about the land that we've since forgotten, and I'd rather it was read by someone who cares for this place.",
    "elder amulet remember": "Tell me about the first flock you tended. There was a ram, wasn't there?",
    "elder amulet remember answ": "*[The old man goes still]* ...Nobody alive should know about that ram. I was barely more than a boy. *[He looks at you for a long moment, "
                                 +"then takes an amulet of worn horn from around his neck]* I don't know how you know, and I don't think I want to. But it seems you were meant to have this. Keep it, and be strong.",
    "elder amulet answ": "Ah, sorry for startling you. I'm just thankful for all your help in the village, it means a lot to an old man like me, so I wanted you to have this. It's an amulet made of a horn of one of the rams from the first flock of sheep that was ever under my care. Please, keep it and be strong.",
    "mofu#elder amulet answ": "Ah, sorry for startling you. I'm just thankful for all your help in the village, it means a lot to an old man like me, so I wanted you to have this. It's an amulet made of a horn I shed many long years ago, back in my prime. Please, keep it and be strong.",
    
    //VILLAGE CRAFTSMAN
    "craftsman description": "You see an old man who clearly experienced a lot in life. He's wearing some handmade accessories. Despite his age, his fingers seem exceptionally nimble.",
            "mofu#craftsman description": "You see an old man with a medium length white tail, who clearly experienced a lot in life. His hair is composed of a black and a white part, with the former very dulled by age. He's wearing some handmade accessories. Despite his age and his massive hands, his fingers seem exceptionally nimble.",
    "craftsman hello": "Hello, I heard you wanted to talk to me?",
    "craftsman hello answ": "Ahh, good to see you, traveler. I just thought of a little something that could be of help for someone like you. See, young people these days "+
            "don't care about the good old art of crafting and prefer to buy everything from the store, but I have a feeling that you just might be different. "+
            "Would you like a quick lesson?",
    "craftsman notebook": "Did you want to see me?",
    "craftsman notebook answ": "Hmph. I did. *[He pushes a grease-stained notebook across the table]* Forty years of measurements, mistakes and tricks. "
        +"My hands shake too much to use most of it now, and nobody else in this village ever had the patience. You did. Don't let it gather dust, and don't laugh at the drawings.",
    "craftsman lessons": "No need for the lesson, I already know the basics. Tools, materials and a lot of patience, right?",
    "craftsman lessons answ": "...Right you are. Did someone already tell you about my little lessons? Well, it saves an old man's breath. "
            +"You do sound like you've done this before. Here, take these, they'll be more useful in your hands than gathering dust in mine.",
    "craftsman learn": "Sure, I'm in no hurry.",
    "craftsman learn answ": "Ahh, that's great. Well then... \n*[Old man spends some time explaining all the important basics of crafting and providing you with tips]*\n"+
            "Ahh, and before I forget, here, take these. They will be helpful for gathering necessary materials.",
    "mofu#craftsman learn answ": "Ahh, that's great. Well then... \n*[Old man spends some time explaining all the important basics of crafting and providing"
            +" you with tips, his large fingers proving to be as nimble as they seemed]*\n"
            + "Ahh, and before I forget, here, take these. They will be helpful for gathering necessary materials.",
    "craftsman leave": "I'm not interested.",
    "craftsman leave answ": "Ahh, I see. Maybe some other time then, when you change your mind, hmm?",
    "craftsman remind 1": "Could you remind me how to create equipment for myself?",
    "craftsman remind 1 answ":  "Ahh, of course. Unless you are talking about something simple like basic clothing, then you will first need to create components that can then be assembled together. "+
            "For weapons, you generally need a part that you use to hit an enemy and a part that you hold in your hand. For armor, you will need some actual armor and then something softer to wear underneath, "+
            "which would mostly mean some clothes.",
    "craftsman remind 2": "Could you remind me how to improve my creations?",
    "craftsman remind 2 answ": "Ahh, that's simple, you just need more experience. This alone will be a great boon to your efforts. For equipment, you might also want to start with better components. "+
            "After all, even with the most perfect assembling you can't turn a bent blade into a legendary sword.",
    "craftsman remind 3": "Could you remind me how to get crafting materials?",
    "craftsman remind 3 answ": "Ahh, there's multiple ways to do that. You can gain them from fallen foes, you can gather them around, or you can even buy them if you have some spare coin.",
    "craftsman remind 4": "How do I get better at crafting?",
    "craftsman remind 4 answ": "Ahh, there aren't any secrets, you just need to keep practicing it. Just don't spend your entire life working with the same lousy materials, try to work on stronger stuff when you feel confident. There's a limit to how much you can learn by working with rat leather, isn't there?",
    "craftsman about guard": "So what's the story of that village guard girl?",
    "craftsman about guard answ": "Ahhh, our little warrioress... She once wanted to be an adventurer, but I believe it didn't work out for her. Hard work is not enough when talent is lacking nor can it allow one to conquer fate, I'm afraid. Still, she's a good girl and keeps us safe now.",
    "mofu#craftsman about guard answ": "Ahhh, our fierce she-wolf... She once wanted to be an adventurer, but I believe it didn't work out for her. Hard work is not enough when talent is lacking nor can it allow one to conquer fate. Still, she's a good girl and keeps us safe now.",
    
    //VILLAGE GUARD
    "guard description": "You see a woman in a set of light armor, with a spear in her hand and two daggers on her belt. There's a scar across her face. She's got her hair in a wolfcut.",
    "mofu#guard description": "You see a tall woman in light armor, with a spear in her hand and two daggers on her belt. "
            +"Her sharp fuzzy ears rotate every now and then towards any new sound, while her fluffy tail remains motionless, giving her an appearance of a wild wolf. "
            +"There's a scar across her face. She's got her hair in a wolfcut, which matches her wolfish appearance quite well on more than just lexical level. "
            +"When she spots you, she looks at you as if you were prey, but then her expression softens a lot.",
    "guard hello": "Hello?",
    "guard hello answ": "Hello. I see you are finally leaving, huh?",
    
    "guard job": "Do you maybe have any jobs for me?",
    "guard job answ": "You are somewhat combat capable now, so how about you help me and the boys on patrolling? Not much happens, but it pays better than working on the fields",
    "guard tips": "Can you give me any tips for the journey?",
    "guard tips answ": "First and foremost, don't rush. It's fine to spend some more time here, to better prepare yourself. "
            +"There's a lot of dangerous animals out there, much stronger than those annoying rats, and in worst case you might even run into some bandits. "
            +"If you see something that is too dangerous to fight, try to run away. There's no shame in staying alive to fight on another day, when chances of survival become better, and it would be a pity if someone with your looks were to die~",
    "guard drills": "I know the basics already. Can we go straight to the three standard techniques?",
    "guard drills answ": "Huh. You stand like someone I've already trained, and I'd remember a face like yours~ "
            +"Never mind the lecture, then. Let's spar and see if your body remembers what your head seems to know.",
    "guard teach": "Could you maybe teach me something that would be of use?",
    "guard teach answ":  "Lemme take a look... Yes, it looks like you know some basics. Do you know any proper techniques? No? I thought so. I could teach you the most standard three. "
            +`They might be more tiring than fighting the "normal" way, but if used in a proper situation, they will be a lot more effective. Two can be easily presented through `
            + "some sparring, so let's start with it. The third I'll just have to explain. How about that?",
    "guard quick": "So about the quick stance...",
    "guard quick answ": `It's usually called "quick steps". As you have seen, it's about being quick on your feet. `
                    +"While power of your attacks will suffer, it's very fast, making it perfect against more fragile enemies",
    "guard heavy":  "So about the heavy stance...",
    "guard heavy answ": `It's usually called "crushing force". As you have seen, it's about putting all your strength in attacks. ` 
                    +"It will make your attacks noticeably slower, but it's a perfect solution if you face an enemy that's too tough for normal attacks",
    "guard wide": "What's the third technique?",
    "guard wide answ": `It's usually called "broad arc". Instead of focusing on a single target, you make a wide swing to hit as many as possible. ` 
                    +"It might work great against groups of weaker enemies, but it will also significantly reduce the power of your attacks and will be even more tiring than the other two stances.",
    "guard hi": "Hi again, how's it going?",
    "guard hi strong answ": "Hey there. *[She watches the way you stand, the way your hand rests near your weapon]* You've done this for years, haven't you? "
                           +"Good. We could use someone like you around here, cutie~\n *[She bends forward and pats your head a few times with a surprisingly gentle touch]*",
    "guard hi answ": "Hey there. I heard you've been helping around a lot, good job cutie~\n *[As she says that, she bends forward and pats your head a few times with a surprisingly gentle touch]*",
    "mofu#guard hi answ": "Hey there. I heard you've been helping around a lot, good job cutie~ \n "
                            +"*[As she says that, she bends forward and pats your head a few times with a surprisingly gentle touch, her tail slightly wagging]*",
    "guard tips 2": "Can you give me any training tips?",
    "guard tips 2 answ": "It's not always best to focus on a singular skill, you might learn more if you come back to training after getting more experienced in other aspects and finding new insights."
                            +" There are also some unconventional training styles that I heard of, like fighting with no weapons or with no armor whatsoever, but I wouldn't recommend it to you, cutie."
                        +" It's enough that one of us is covered in ugly scars.",
    "guard scars": "I don't think your scar is ugly",
    "guard scars answ": "*[She doesn't answer you, just looks away. You can see in her facial expression that she appreciates your words, but doesn't really believe them]*",
    "guard serious": "Can we try a more serious fight?",
    "guard serious answ": "Ohhh, someone wants to impress the cute guard lady? Sorry, but I'm way too strong for you~",
    "mofu#guard serious answ": "Ohhh, someone wants to impress the cute fluffy wolf lady? Sorry, but I'm way too strong for you~",
    "guard pats": "[Ask for more headpats]",
    "guard pats answ": "[She smiles and pats your head a few more times]",
    "guard try": "[Try to pat her head]",
    "guard try answ": '[Nuh uh. She pats your head instead~~~]',
    "guard try answ too short": "[You're too short to reach, though she seems to find your attempts cute. She pats your head instead~~~]",
    "guard trust": "Someone said you were looking for me?",
    "guard trust answ": "I did. You know, I told you I was a terrible teacher. I still am. But the whole village trusts you now, and so do I, so I'm going to teach you properly, "
        +"the way I was taught. No charge, before you ask. *[She trains you until the sun goes down, and you can barely lift your arms by the end]* Not bad, cutie. Not bad at all.",
    "guard teach more": "Can you teach me something more?",
    "guard teach more answ": "I'm sorry, but no, that will have to be enough. Trust me, I'm generally a terrible teacher, I know that from experience. It will be better for you to not get any bad habits because of me.",
    
    //VILLAGE MILLERS
    "millers description": "You see two teenagers with mischievous looks on their faces. It's only with a great deal of effort that you manage to recognize them both as men. One of them has red hair, the other gray.",
    "mofu#millers description": "You see two teenagers with mischievous looks on their faces. It's only with great deal of effort that you manage to recognize them both as men. One has cat ears, red hair, and a fluffy tail, the other has mouse ears, gray hair, and a tail with barely any hair on it.",

    "millers hello": "Hello there",
    "millers hello answ": "[Red] Hi~! \n [Gray]: Hello",
    "mofu#millers hello answ": "[Cat] Hi~! \n [Mouse]: Hello",
    "millers how": "Are you doing alright? Elder asked me to check on you.",
    "millers how answ": "[Gray] We are fine, mostly. \n [Red] Except for rats in the storehouse, especially since we are about to have grain delivery."
            +" \n [Gray] The big rats, like on the fields... \n [Red] So if you could help us with them, it would be great!",
    "mofu#millers how answ": "[Mouse] We are fine, mostly. \n [Cat] Except for rats in the storehouse, especially since we are about to have grain delivery."
            +" \n [Mouse] The big rats, like on the fields... \n [Cat] I would prefer mice, at least those are cute. \n [Mouse] Shut up. \n "
            +"[Cat] So if you could help us with them, it would be great!",
    "millers young": "Aren't you two a bit too young to have a job?",
    "millers young answ": "Did elder call us kids again? He refers to half of the village this way. And no, we are both adults, even if barely~",
    "millers sure": "Sure, I can deal with them.",
    "millers sure answ": "[Red] Ehehe, thank you~ \n [Gray] We will get you some reward for it later. \n [Red] A bit of money, and maybe a kiss or two~",
    "mofu#millers sure answ": "[Cat] Ehehe, thank you~ \n [Mouse] We will get you some reward for it later. \n [Cat] A bit of money, and maybe a kiss or two~",
    "millers cleared": "I cleared out your storehouse",
    "millers cleared answ": "[Red] Nice job! \n[Gray] Now where is that grain? \n [Red] Oh right, it was supposed to be delivered by now."
            +" \n[Gray] Could you search the village for a cart loaded with bags of grain that's 'supposed' to be heading our way?",
    "mofu#millers cleared answ": "[Cat] Nice job! \n[Mouse] Now where is that grain? \n [Cat] Oh right, it was supposed to be delivered by now. "
            +"\n[Mouse] Could you search the village for a cart loaded with bags of grain that's 'supposed' to be heading our way?",
    "millers delivered": "Your delivery has arrived.",
    "millers delivered answ": "[Red] Thanks \n[Gray] Thank you! \n[Red] And here's your reward, {%dynamic(gendered playful)%}.",
    "mofu#millers delivered answ": "[Cat] Thanks \n[Mouse] Thank you! \n[Cat] And here's your reward, {%dynamic(gendered playful)%}.",
    "millers kiss": "So about that kiss you promised...",
    "millers kiss answ": "[Red] Yes? Which one of us do you want it from?",
    "mofu#millers kiss answ": "[Cat] Yes? Which one of us do you want it from?",
    "millers kiss mouse": "How about... your gray-haired friend?",
    "millers kiss mouse answ": "*[Gray-haired teen slowly approaches you from the side and gives you a gentle smooch on your cheek, then steps back with a slightly shy smile]*",
    "mofu#millers kiss mouse answ": "*[Mouse teen slowly approaches you from the side and gives you a gentle smooch on your cheek with his tail brushing against your legs,"
            +" then steps back with a slightly shy smile]*",
    "millers kiss cat": "How about... you?",
    "millers kiss cat answ": "*[Red-haired teen slowly approaches you from the side and gives a gentle smooch on your cheek, then steps back with a smirk]*",
    "mofu#millers kiss cat answ": "*[Cat teen slowly approaches you from the side and gives a gentle smooch on your cheek with his tail brushing against your legs,"
            +" then steps back with a smirk]*",
    "millers kiss both": "How about... both of you?",
    "millers kiss both answ": "*[The two slowly approach you from both sides and you receive two simultaneous gentle smooches, one of each of your cheek, after which they take a step back]*",
    "mofu#millers kiss both answ": "*[The two slowly approach you from both sides and you receive two simultaneous gentle smooches, one of each of your cheek with their"
            +" tails brushing against your legs, after which they take a step back]*",
    "millers reject nice": "I appreciate the offer, but I'm not interested in that kind of thing",
    "millers reject nice answ": "[Red] Oh well, that's a pity~",
    "mofu#millers reject nice answ": "[Cat] Oh well, that's a pity~",
    "millers reject mean": "Ewww, no, I want you to forget about that whole idea",
    "millers reject mean answ": "[Red] Whatever you say~",
    "mofu#millers reject mean answ": "[Cat] Whatever you say~",
    "millers kiss more": "Can I get one more kiss?",
    "millers kiss more answ": "[Red] Hmmm... should we? \n[Gray] Maybe some other time. \n[Red] You heard him~",
    "mofu#millers kiss more answ": "[Cat] Hmmm... should we? \n[Mouse] Maybe some other time. \n[Cat] You heard him~",
    "millers how2": "So, how's it going?",
    "millers how2 answ": "[Red] Kinda boring, but at least company is good. \n[Gray] What he said.",
    "mofu#millers how2 answ": "[Cat] Kinda boring, but at least company is good. \n[Mouse] What he said.",
    "millers about guard": "Do you know anything about that girl who guards the village?",
    "millers about guard answ": "[Red] Nope, nothing. She just happens to be exactly same in every single aspect, as far as oral descriptions go, as one of the continent's top ten adventurers who retired just before she returned."
                            +" \n[Gray] Obviously it's a total coincidence, right? *[The two exchange amused looks]*"
                            +" \n[Red] Jokes aside, no one here besides us managed to make that connection, that's just sooo stupid~"
                            +" \n[Gray] When they hear how there was a powerful adventurer who happens to match her perfectly, they all just assume that it's a pure coincidence and a completely different person."
                            +" \n[Red] She doesn't seem to care much about it, probably prefers peace and quiet. Let her have that, I'm sure she went through a lot, and with her here we can feel safer than ever.",
    "mofu#millers about guard answ": "[Cat] Nope, nothing. She just happens to be exactly same in every single aspect, as far as oral descriptions go, as one of the continent's top ten adventurers who retired just before she returned."
                            +" \n[Mouse] Obviously it's a total coincidence, right? Two completely unrelated wolves. *[The two exchange amused looks]*"
                            +" \n[Cat] Jokes aside, no one here besides us managed to make that connection, that's just sooo stupid~"
                            +" \n[Mouse] When they hear how there was a powerful adventurer who happens to match her perfectly, they all just assume that it's a pure coincidence and a completely different person."
                            +" \n[Cat] She doesn't seem to care much about it, probably prefers peace and quiet. Let her have that, I'm sure she went through a lot, and with her here we can feel safer than ever.",
    "millers river": "Is something bothering you two?",
    "millers river answ": "[Gray] The river. It's higher every day, and the bank by the mill is all crumbling. \n[Red] If it floods, the mill and half of the fields go under~ We'd need stone bricks and logs to shore it up, and someone strong to carry them.",
    "mofu#millers river answ": "[Mouse] The river. It's higher every day, and the bank by the mill is all crumbling. \n[Cat] If it floods, the mill and half of the fields go under~ We'd need stone bricks and logs to shore it up, and someone strong to carry them.",
    "millers reinforce bank": "[Reinforce the riverbank with 10 stone bricks and 10 wood logs]",
    "millers reinforce bank answ": "[You spend the afternoon hauling stones and driving logs into the mud. By evening, the bank by the mill looks like it could hold back a lot more water.] \n[Red] You're the best~ \n[Gray] Thank you. Really.",
    "mofu#millers reinforce bank answ": "[You spend the afternoon hauling stones and driving logs into the mud. By evening, the bank by the mill looks like it could hold back a lot more water.] \n[Cat] You're the best~ \n[Mouse] Thank you. Really.",
    "millers reinforce bank not": "[You'll need 10 stone bricks and 10 wood logs for that]",
    "millers reinforce bank weak": "[The stones are too heavy for you to drag into place]",
    "millers reinforce bank slip": "[A log slips into the river and the bank caves in again. You'll have to start over]",
    
    //TOWN GUARD / GATE GUARD
    "g guard description": "You see a massive man in a steel chainmail, with a spear in his hand and a sword on his belt.",
    "mofu#g guard description": "You see a massive, hairy man with round ears and a tiny tail. He's clad in a steel chainmail, with a spear in his hand and an axe on his belt.",
    "g guard hello": "Hello, can I get in?",
    "g guard hello answ": "The town is currently closed to everyone who isn't a citizen or a merchant guild's member.",

    "g guard entry": "I was told by a reliable source that I can actually be allowed inside if I meet some conditions. Is that correct?",
    "g guard entry answ": "I guess. Fee of 15 silver coins, or just, I don't know, help around enough for my superiors to notice and decide you're not a troublemaker. "
                         +"How you do that without entering, that's not my business.",

    "g guard entry remind": "Could you remind me what to do to get in?",
    "g guard entry remind answ": "Fee of 15 silver coins, or help around and hope someone notices.",

    "g guard entry rep": "I think I have done enough, haven't I?",
    "g guard entry rep answ": "Yeah, well, I guess. Just go inside and don't stand here the all day.",

    "g guard entry money": '"This should cover the entry fee."',
    "g guard entry money answ": "Guard quickly counts the money, then tells you to move.",
    
    //SUSPICIOUS GUY / PUPPY
    "sus description 1": "You see a young man in shabby clothes and with messy hair, who keeps looking around. He appears to have some nervous ticks, or maybe he's just really stressed. He notices you and stares.",
    "sus description 2": "You see a young man in shabby clothes and with messy hair, who keeps calmly looking around. The moment he notices you, he appears to get calmer.",
    "mofu#sus description 1": "You see a young man in shabby clothes and with messy hair, who keeps looking around. He appears to have some nervous ticks, or maybe he's just really"
        +" stressed. Both his doggy ears and his tail are lowered and not moving. He notices you and stares.",
    "mofu#sus description 2": "You see a young man in shabby clothes and with messy hair, who keeps calmly looking around, with ears straight up and"
        +" occasionally turning towards new sounds. The moment he notices you, he appears to get calmer and his tail starts slowly wagging.",
    
    "sus hello": "Hello? Why are you looking at me like that?",
    "sus hello answ": "Y-you! You should be dead! *the man pulls out a dagger*",
    "sus defeated": "What was that about?",
    "sus defeated answ": "I... We... It was my group that robbed you. I thought you came back from your grave for revenge... Please, I don't know anything. "
        +"If you want answers, ask my ex-boss. He's somewhere in the town. Just ask the guard about entry, I know there are some ways to be allowed in.",
    "sus behave": "Are you behaving yourself?",
    "sus behave answ": "Y-yes, boss! Please don't beat me again!",
    "sus boss": "Stop calling me 'boss'",
    "sus boss answ": "Yes, boss! Sorry, boss!",
    "sus situation": "By the way, how are things in this slum?",
    "sus situation answ": "A-as you can see and hear boss, it's pretty b-bad, but it can't be helped without taking out the g-gang...",
    "sus gang": "What gang?",
    "sus gang answ": "It's j-just a gang, they don't call themselves anything special, boss. Their hideout is over t-there, you should stay away from it. Almost every k-killer and thug around t-the slum is a part of their group...",
    "sus gang defeated": "That gang you mentioned? I dealt with them.",
    "sus gang defeated answ":  "I know boss, we all heard the commotion! You're the best! I think the local trader already pulled out some gear he was hiding from them, you should check it out! \n*[Pauses for a moment]* I wish I had shown you my defensive tricks before that, it might have made your job easier...",
    "sus behave 2": "Are you behaving yourself?",
    "sus behave 2 answ": "Y-yes, I didn't do anything bad since the last time, boss!",
    "sus behave 3": "Are you behaving yourself?",
    "sus behave 3 answ": "Of course boss!",
    "sus stash": "I heard you wanted a word with me?",
    "sus stash answ": "Boss! Yeah. So, since you took care of those thugs, people around here have been leaving things with me. For you. A coin here, a shiny stone there. "
        +"They didn't know how else to say thanks. *[He hands you a heavy pouch]* All of it's there, I swear. Well, nearly all of it.",
    "sus tricks": "You said something about defensive tricks? Show me",
    "sus tricks answ": "Sure, boss! So, it's really about focusing on your legs to either jump away faster or to better brace the shield, and... *[He continues explaining for a while]*",
    "sus headpat": "[Pat his head]",
    //line above: not reachable without mofu mofu
    "sus headpat answ": "[He smiles like a little puppy]",
    //line above: theoretically reachable if someone disables mofu mofu while in dialogue?
    "mofu#sus headpat answ": "[He smiles like a little puppy, his tail wagging a lot faster]",
    
    //OLD LADY OF SLUMS
    "old description 1": "With some safety returned to the area, more folk are now out on the streets. One of them, an elderly lady, is looking at you.",
    "old description 2": "You see a gentle elderly lady with warm look in her eyes",
    "mofu#old description 1": "With some safety returned to the area, more folk are now out on the streets. One of them, an elderly tanuki lady, is looking at you.",
    "mofu#old description 2": "You see a gentle elderly tanuki lady with warm look in her eyes",
    "old hello": "[Let her approach you.]",
    "old hello answ": "Hello young warrior. I understand it is you who we have to thank for freeing us from those thugs. Few these days have the gumption, and even fewer the strength to take them on. Well done! Such heroism deserves a reward, and while none of us have much to offer as you can see, the least I can do is make sure our hero doesn't go hungry. Would you care to join me for dinner?",
    "old dinner": "[Accept the offer.]",
    "old dinner answ": "[You join the woman in her shack for a humble, yet satisfying meal. While the main ingredients are simple, they are well flavored and garnished with herbs.]",
    "old ingredients": "[Compliment the food and ask where she gets ingredients.]",
    "old ingredients answ": "Surprised? Live here long enough, and you learn how to get by without a lot of pricey things. No, I'm not talking about stealing - I may be poor, but I still have my pride! No, I'm talking about the plants that grow all around. Most people pass them by, without realizing how useful they can be. Ha! Maybe there IS another way I can reward you! I can teach you what to look for, if you're interested.",
    "old fever": "What's going on? Everyone is coughing.",
    "old fever answ": "A fever, the bad kind. It started a few houses down and it's spreading fast. Herbs won't be enough this time, we need real remedies, and nobody here can afford them. If someone brought ten of them, I could keep it from going any further.",
    "old fever remedies": "[Give her 10 remedies]",
    "old fever remedies answ": "Ten! Bless you, child. I'll get them to the sick right away. With these, the fever won't get past this street.",
    "old fever remedies not": "[You don't have 10 remedies (medicine) with you]",
    
    //FARM SUPERVISOR
    "sup hello": "Hello",
    "sup hello answ": "Hello stranger",
    "sup work":  "Do you have any work with decent pay?",
    "sup work answ": "We sure could use more hands. Feel free to help my boys on the fields whenever you have time!",
    "sup anything": "Is there anything I can help you with?",
    "sup anything answ": "I don't think so, nothing aside from normal work... Actually there is one thing. We're in a dire need of 50 packs of bonemeal and lost our supplier on top of that, so I'm willing to pay you a triple price. Bad news is, you will have to bring all 50 in a single delivery.",
    "sup bonemeal": "More bonemeal, you say?",
    "sup bonemeal answ": "Absolutely! I know the lower price might not be the most appealing, but at least it's stable, unlike the market, and at times might be a lot better than what any trader would pay you for it.",
    "sup animals": "Do you sell anything?",
    "sup animals answ": "Sorry, I'm not allowed to. However if you were to help us produce something, I could let you take part of it. "+
                        "For example our sheep need shearing, if you're interested in some free wool. There's also a lot of work with harvesting apples at the orchards during the season.",
    "sup fight0": "Do you have any task that requires some good old violence?",
    "sup fight0 answ": "I kinda do, but you don't seem strong enough for that. I'm sorry.",
    "sup boars": "Are those boars still ruining your fields? I can deal with them.",
    "sup boars answ": "How do you even know about the boars? ...Well, you sound like you've faced them before, and I'm in no position to refuse. "
            +"They come from somewhere along the forest road. Make sure they stop bothering us and I'll pay you well.",
    "sup fight": "Do you have any task that requires some good old violence?",
    "sup fight answ": "Actually yes. There's that annoying group of boars that keep destroying our fields. "
        + "They don't do enough damage to cause any serious problems, but I would certainly be calmer if someone took care of them. "
        + "Go to the forest and search for a clearing to the north, that's where they usually roam when they aren't busy eating our crops. "
        + "I will of course pay you for that. 4 silver coins is the most I can offer, I'm running on a strict budget here.",
    "sup things": "How are things around here?",
    "sup things answ": "Nothing to complain about. Trouble is rare, pay is good, and the soil is as fertile as my wife!",
    "sup defeated boars": "I took care of those boars",
    "sup defeated boars answ": "Really? That's great! Here, this is for you.",
    "sup troubled unavailable": "Is there any other help you need?",
    "sup troubled unavailable answ": "I might have something for you after the winter ends",
    "sup troubled": "You look troubled",
    "sup troubled answ": "Troubled? I'm fuming, I'm going insane here! Those damn accursed ants, they keep destroying crops by eating their roots over and over again!"
        + " If I could, I would drop everything, grab a sword and a shovel and go find their damn nests, and then slaughter every last one of them! Not just soldiers and workers, but queens and larvae too!"
        + " Destroy their nests for me and you will have my gratitude, I will even pay you out of my own pocket!... Oh, and you can borrow a shovel from the farm if you don't have your own.",
    "sup eliminated": "The ants are gone, though there are some trails leading to the forest",
    "sup eliminated answ": "That's just... thank you, thank you so much! Here, take this, you earned it! As for the forest, I don't really care, as long as they don't come back.",
    "sup deliver": "[Deliver the bonemeal]",
    "sup deliver answ": "Thank you very much, here's your money! If you ever want to make more deliveries of this size, we will gladly take them, although it will have to be for the regular price",
    "sup deliver not": "I'm sorry, but that's not enough",
    "sup deliver 2": "[Deliver the bonemeal]",
    "sup deliver 2 answ": "Thank you very much, here's your money! We will gladly take more, whenever you have it!",
    "sup deliver 2 not": "I'm sorry, but that's not enough",
    "sup description": "You see a well dressed man with a notebook on his belt and a hat on his head. Despite seeming more like a scribe, he's buff and tanned.",
    "mofu#sup description": "You see a well dressed man with a notebook on his belt and a hat on his head, awkwardly placed between a pair of antlers."
            +" Despite seeming more like a scribe, he's buff and tanned.",

    //NEKOMIMI PROPRIETRESS (NEKOMIMI CAFE)
    "nekomimi proprietress description": "You see a nekomimi woman with an ornamental smoking pipe in her hands. It seems to be just a decoration meant to make her look more prestigious, "
                                        +"as it's clearly empty and there's not even a hint of tobacco smell coming from the pipe or from the woman. She has plum-colored hair, "
                                        +"and her bangs cover one eye. She's dressed in a risque way, wearing an off-shoulder kimono (held by a small, barely noticeable strap) that almost reveals her bossom, "
                                        +"but her modest proportions make the look much less provocative than she likely intended.",
    "proprietress hi": "Hello",
    "proprietress hi answ": "Hi there, cutie. I hope you will enjoy your stay with us and have fun~",
    "proprietress hi answ cat": "Hi there, cutie. If you're looking for work, we don't have any free spots. But if you're here to enjoy yourself among your own kind, then I hope you will have fun~",
    "proprietress hi answ dog": `Hi there, cutie. We don't often get your kind here, but you are as welcome as any other guest. Just please don't go "bau bau" at anyone and remember that when a cat wags `
                               +`their tail it likely means irritation or anger, rather than happiness. I hope you will enjoy your time with us~`,
    "proprietress hi answ rare": "Hi there, cutie. I don't think we've served your kind before, but I hope you will enjoy your stay and have lots of fun~",
    "proprietress hi answ mouse": "Hi there, cutie. We love having your kind here, I'm sure you will get to enjoy some special attention. Just try to not get eaten~",
    "proprietress offer": "What does this place have in offer?",
    "proprietress offer answ": `Great and cute service, food and drinks, and if you feel generous, there's the "special service"~`,
    "proprietress special": `What's that "special service" thing?`,
    "proprietress special answ": "For a mere 10 pieces of silver, you can get an hour of personal private time with any of our maids, boy or girl, you choose~", //I swear this is not what it seems
    "proprietress special 2": `I tried that "special service" you offer and it was exquisite, but now I feel like I need something even more intense.`,
    "proprietress special 2 answ": "Here's the deal. You, five maids, private room, and air full of catnip vapors. It will cost 3 gold coins, because they might not be "
                                 + "fit for work for at least a few hours afterwards and will need rest.",
    
    //CAT CAFE OWNER                             
    "cat cafe owner description": "The owner, or whoever this person actually is, sits calmly behind the counter, with a cat on their lap and another "
                                + "cat just laying on their shoulders, basically wrapped around the back of the owner's neck. That must feel really nice and warm... "
                                + "It seems impossible to accurately guess their gender. They have light brown hair in long ponytail and wear glasses",
    "cat cafe hi": "Hello",
    "cat cafe hi answ": "Hi there. I hope you will enjoy the company of our cats.",
    "cat cafe hi answ cat": "Hi there. If you're looking for work, try that other cafe. But if you're here to enjoy yourself among some quadruped cats, then I hope you will have fun.",
    "cat cafe hi answ dog": `Hi there. I hope you will enjoy your time here. Just try not to scare any of the cats and remember that when a cat wags `
                               +`their tail it usually means that they are unhappy.`,
    "cat cafe offer": "What does this place have in offer?",
    "cat cafe offer answ": `Cats. Lots of cats. Also food and drinks. And also "the room", if you're feeling generous~`,
    "cat cafe special": `What's that "room" thing?`,
    "cat cafe special answ": "For a mere 10 pieces of silver, you can get an hour in private room with some of our friendliest cats that will just assault you with cuddles and purrs.",
    "cat cafe special 2": `I tried that "special service" you offer and it was amazing, but now I feel like I need something more.`,
    "cat cafe special 2 answ": "Okay then. How about... Thrice as many cats, plus air filled with catnip vapors? It will cost 3 gold coins, because they might "
                                 + "spend rest of the day sleeping and be unavailable to other clients.",                             
    
    //GALLOWS GUARD
    "gallows guard description": "The lonely guard is clearly bored beyond anything. The kind of person that is constantly pondering on whether she should just quit her job, "+
                                "but knows she needs to have some kind of income and can't find anything else. She keeps glancing at you as if almost hoping that you would try doing anything "
                                +"that could be an excuse to leave her post for even a moment. She's equipped with a typical for this town set of steel chainmail, spear, and sword.",
    "gallows guard hi": "Hi.",
    "gallows guard hi answ": "...hello.",
    "gallows guard corpse": "May I know who's corpse this is?",
    "gallows guard corpse answ": "A criminal... Sigh, not like I have anything better to do. They were a leader of a gang that made quite a mess in the "
                                +"areas surrounding our town. Robberies, murders, taking slaves, stuff like that. Tried to get into the town with "
                                +"all their money, got caught very quickly due to having bad temper and to trying to pay with money that was, "
                                +"in the most literal sense of the word, covered in blood. Sure, it was old and dried, but still blood. Then they "
                                +"admitted to everything quite easily during investigation. Must have been a mix of alcohol and bravado, but it "
                                +"made for one of quickest death sentences in last decade, or so I was told.",
    "gallows guard what": "Sounds like this's who I was looking for. I was robbed some time ago and knocked out, lost my memories too. Honestly I don't know what to do now.",
    "gallows guard what answ": "Can't help you with that, sorry. However... It might be worth checking the local temple if you haven't done that yet, just ask for help "
                              +"with this specific issue and who knows, they might have some kind of healing magic or a ritual that would work for your problem.",
    
    "gallows guard hi 2": "So how's it going?",
    "gallows guard hi 2 answ": "Believe it or not, but I'm really bored",

    //TEMPLE PRIEST
    "temple priest description": "The only priestess in here is a young woman with white hair, wearing a white kimono-like robe "
                                +"paired with a long red skirt. She's smiling, but also seems to be on alert for anyone who could require her assistance.",
    "mofu#temple priest description": "The only priestess in here is a young woman with white hair, wearing a white kimono-like robe "
                                     +"paired with a long red skirt. She's a fox girl, with long pointy ears and a massive and fluffy tail. "
                                     +"She's smiling, but also seems to be on alert for anyone who could require her assistance.",
    "temple priest hi": "Hi.",
    "temple priest hi answ": "Welcome visitor, welcome to our temple~!",
    "temple priest services": "What services do you offer?",
    "temple priest services answ": "Prayer, spiritual guidance, and of course blessings. Gods are plentiful and what they wish for in their followers varies, "
                                 + "but most of them freely grant their blessings in exchange for a simple offering.",
    "temple priest memory": "I was told that it might be possible to get help restoring my missing memories.",
    "temple priest memory answ": "Oh, a memory issue? Why yes, it's certainly possible to fix, at least to some degree. Full success of the ritual cannot be guaranteed, but "
                                +"you would recover at least some memories. I must mention that I will get an involuntary glance at them during the ritual, but I'll swear"
                                +"full secrecy. It will also cost you a bit, because it requires some very specialized magic equipment, "
                                +"takes a while to ensure its safe, and then there's our fee. A total of... mhm... *[she pauses and looks at you]* ...40 silver coins. "
                                +"It will also take five or six days to prepare, so if you decide that you want to proceed with it, best to pay as soon as you can~",
    "temple priest agree": "I want to undergo the memory restoration ritual. Here's the money.",
    "temple priest agree answ": "Mhm... Yes, it seems to be correct. Very well then, as I said, please come visit me in five or six days. Or any time in between, "
                               +"we do have other services after all and most of preparations for the ritual don't require my presence.",

    "temple priest remind": "Please remind me what we discussed about the ritual",
    "temple priest remind answ": "Oh my, issues with your memory seem serious. As I said earlier, it will cost you 40 silver coins and then you will have to wait "
                                +"for the preparations to be completed. I will make an oath to keep secret any memory I might happen to glance at.",
    "temple priest ready": "Is the ritual ready?",
    "temple priest ready answ": "My my, so impatient. Yes, it is ready. It also doesn't take long, maybe a quarter-hour, so we can perform it whenever you wish~",
    "temple priest restore": "Perform the memory restoration ritual",
    "temple priest restore answ": "You two move to a small side room. Priestess swears to keep anything she sees a secret, then you lie on the floor inside a perfectly drawn ritual circle with your "
                                + "head on her lap. Next dozen minutes pass in a haze, until a series of memories flashes through your mind near the end. " 
                                + "Childhood, travels, journey to this very city, random bandit attack on the way. It's much more mundane than anyone would have expected, "
                                + "disappointing even, but it also leaves your heart free of this worry, the path forward belonging only to you. The future is yours to choose. The priestess meanwhile "
                                + "makes a strange face and mumbles something about fate.",
    "temple priest altar": "How do the offerings work?",
    "temple priest altar answ": "Pick any of the altars along the wall and leave something on it: a coin, a bundle of healing herbs, or something dearer to you, "
                               +"like a gem or a hunting trophy. The gods answer with a blessing, and which one depends on the moon: the full moon heals, "
                               +"the new moon sharpens the eye, the waxing moon helps you learn and the waning moon shields you. Dearer offerings bring stronger "
                               +"blessings. And please, one at a time~ The gods remember those who come back, but not those who pester them.",
    "temple priest saints": "Is there something I could read about the saints? [donate 1 silver]",
    "temple priest saints answ": "Of course~ We copy the lives of the saints for anyone who wants to know whom they're praying to. Thank you for the donation! "
                                +"Read about a saint before you leave an offering: the gods listen longer to those who know whom they're speaking to.",
    "temple priest recognise": "I'd like to make an offering at the altars.",
    "temple priest recognise answ": "*[She looks at you for a long moment, her head tilted]* How strange... Your soul carries the warmth of our altars, as if you had "
                                   +"prayed here for years. But I've never seen you before. Well, you clearly know the way, so go ahead~",
    "temple priest fate": "What was it you said about fate?",
    "temple priest fate answ": "It's... twisted around you. I haven't seen much, but you shouldn't have survived that attack, it was supposed to be the end of you. Yet "
                              +"it's as if the fate suddenly broke and then remade itself, its flow even now uneven. Someone more skilled would need to read it further "
                              +"to give a definite explanation. Until then, an offering at our altars wouldn't hurt: blessings won't mend fate, but they "
                              +"might help you weather it.",
    "temple priest fate 2": "Is there anyone in the temple I could ask for a proper fate reading?",
    "temple priest fate 2 answ": "No, not currently.",
    "temple priest fate 3": "And outside the temple?",
    "temple priest fate 3 answ": "*[She hesitates]* There is someone... The Mages' guild, the grey tower across the square. Their magus reads threads of fate the way we read prayers, "
                                +"though they'd never call it that. They're not very fond of visitors, but tell them I sent you. A fate like yours will interest them.",
    //ALTARS (interactables, work in progress)
    "altar1 description": "One of the altars along the temple's curved wall",
    "altar 1 look": "Take a closer look at the altar",
    "altar 1 look answ": "It's a simple block of pale stone, worn smooth by countless hands. A few modest offerings rest on top: some flowers, a handful of copper coins, a small loaf of bread.",
    "altar 1 wait": "Make another offering",
    "altar 1 wait answ": "The stone is still warm from your last offering. The gods are generous, but they don't like to be pestered: come back once your blessing has faded.",
    "altar 1 coins": "Leave a silver coin on the altar",
    "altar 1 coins answ": "The coin rings softly against the stone. For a moment the air around the altar feels lighter, as if someone, somewhere, took notice.",
    "altar 1 coins not": "You don't have a silver coin to spare.",
    "altar 1 herbs": "Lay a bundle of five healing herbs on the altar",
    "altar 1 herbs answ": "You tie the herbs together and lay them on the stone. Their scent fills the alcove, sharper and sweeter than it should be.",
    "altar 1 herbs not": "You need five healing herbs for a proper bundle.",
    "altar 1 gem": "Offer a gem",
    "altar 1 gem answ": "The gem sinks into the stone like into still water. The whole altar glows with a deep, steady light, and the light seems to stay with you.",
    "altar 1 gem not": "You don't have any gem to offer.",
    "altar 1 trophy": "Offer a hunting trophy",
    "altar 1 trophy answ": "You set the trophy on the altar and step back. When you look again it's gone, and in its place there's only a faint warmth, and a feeling of being watched over.",
    "altar 1 trophy not": "You don't have any hunting trophy to offer.",
    //SWAMPCHIEF
    "swampchief description 1": "Looking around the encampment, you see a large hut framed by banners and lit torches. You approach the hut, calling out in greeting, but getting no response. "
                            +"As you step closer, you see a large man in thick scaly armor wielding a great trident emerge. He points the trident at you as he takes a firm stance.",
    "mofu#swampchief description 1": "Looking around the encampment, you see a large hut framed by banners and lit torches."
            +" You approach the hut, calling out in greeting, but getting no response."
            +" As you step closer, you see a large man in thick scaly armor wielding a great trident emerge, his thick scaly tail resting behind him."
            +" He points the trident at you as he takes a firm stance.",
    "swampchief description 2": "The chief stands outside his hut, watching you as you move about the encampment with an inscrutable gaze.", //description changes upon accepting In Times of Need
    "swampchief description 3": "The chief stands outside his hut. He nods at you as your eyes meet.", //description changes again upon finishing In Times of Need
	
    "swampchief meet": "Hel-",
    "swampchief meet answ": "Intruder! How bold of you to walk so brashly through our grounds! Bold and foolish! To so bluntly insult the honor of the chief of the Snake Fang Tribe! Raise your blade! There is no sport in killing an unarmed foe!",
    "swampchief remember": "*[You raise your empty hands and bow your head to the chief of the Snake Fang Tribe, as is their custom]* I come to offer my help to your people.",
    "swampchief remember answ": "*[The chief's trident stops halfway, and he looks at you for a long moment]*\n\n"
            +"A stranger from beyond the bog who knows how to greet a chief. Feh! Knowing our ways won't fill our bellies. If you wish to pay fealty to our strength, we'll take your tribute. Now begone from my sight.",
    "swampchief explain": "Wait! I'm not your enemy! I was passing through the swamp and saw the fortifications!",
    "swampchief explain answ": "*[The chief holds for a moment, before relaxing his stance and raising his trident away]*\n\n"
        +"A fool in shoddy garb. You aren't even worth bloodying my spear for. Begone from my sight. We have nothing to offer you, no quarter to give, and no supply to barter. Leave us, and do not return.",
    "swampchief help": "Perhaps you don't have anything to offer, but maybe I can offer to help your people?",
    "swampchief help answ": "And for what would we need the help of a stranger from beyond the bog? Feh! If you wish to pay fealty to our strength, we'll take your tribute. Now begone from my sight.",
    "swampchief mid help": "I'm going to ask around and see how I can-",
    "swampchief mid help answ": "I did not ask, stranger. Be gone from my sight before I change my mind.",
    "swampchief report": "I've been helping out around the tribe.",
    "swampchief report answ": "Yes. I've been watching you run about. I have heard nothing but high praises of your efforts, even from my more cantankerous charges.",
    "swampchief confirm": "Times are hard, and this land is dangerous. I've just been trying to give what help I can.",
    "swampchief confirm answ": "Ever the fool, you are."
        +"\n\n*[The chief smiles at you]*\n\n"
        +"But fools seem to be in high supply right now, and rarely have I seen one as capable as you. I should know. I'm reminded every time I... " //"every time I see myself."
        +"\n\n*[The chief breaks his gaze, before taking a ring off and presenting it to you]*\n\n"
        +"You have given tribute to the Snake Fang Tribe, graciously and beyond all reason. I would be the greatest of fools to disrespect that. Please, accept this as token of my heartfelt gratitude, and with it, my friendship.",
    "swampchief accept": "You honor me with your gift.",
    "swampchief accept answ": "Perhaps if we had allies such as you... I would be humbled if you would become one of our den kin -- that is, consider yourself among my charges. "
        +"I will send word that our artisans are to share their workhuts with you, if you wish to avail yourself to them. "
        +"You are welcome to rest in our longhouse. I would only ask that you be mindful of the young woman resting within.",
    "swampchief trial": "Your hunters told me you wanted to see me.",
    "swampchief trial answ": "I did, honored friend. There is an old trial among the tribe: one who would stand above all others faces our champion, in the ring of stones, with the whole tribe watching. "
        +"No outsider has ever been offered it. *[He smiles]* No outsider has ever done what you have done, either. Win, and you will wear the champion's torc. Lose, and... well, try not to lose.",
	"swampchief generic": "How are things among the tribe?",
    "swampchief generic answ": "Challenging, honored friend, in these harsh and dangerous times. But maybe we can make it through if we all band together.",
	//
    "swampcook description 1": "As you get closer to the cook's workhut, you're met with a distinctive tune bellowed loudly and an acrid smell emanating from inside. Bracing your nose, you approach to find a short fellow nearly obscured by hanging meats, moving between a rack larger than he is housing thin cuts suspended between grated slats and a large cauldron build into a workbench covered in large slabs of rough leather in various stages of processing. You're surprised to find that he was the source of the singing. Noticing your approach, he stops his song and turns to address you with a smile on his face.", //before accepted task
    "swampcook description 2": "You approach the cook's workhut, finding him standing outside next to a small smokehouse in between splitting logs. As before, you can both smell the leather the cook is processing and hear the song that he is singing long before you see him.", //before finishing delivery
    "swampcook description 3": "As you approach the workhut, you absent-mindedly sing along to the cook's song. He notices your singing before turning to you and giving a big nod with a toothy grin before resuming his work.", //after finishing delivery
	"mofu#swampcook description 1": "As you get closer to the cook's workhut, you're met with a distinctive tune bellowed loudly and an acrid smell emanating from inside."
            +" Bracing your nose, you approach to find a short fellow nearly obscured by hanging meats,"
            +" moving between a rack larger than he is housing thin cuts suspended between grated slats and a large cauldron build into a workbench covered in large slabs"
            +" of rough leather in various stages of processing."
            +" You're surprised to find that he was the source of the singing."
            +" Noticing your approach, he stops his song and turns to address you with a smile on his face, somehow managing to not hit anything with his scaly tail.",
    "mofu#swampcook description 3": "As you approach the workhut, you absent-mindedly sing along to the cook's song."
            +" He notices your singing before turning to you and giving a big nod with a toothy grin before resuming his work, his large tail once again somehow not hitting anything.",
    "swampcook greeting1": "Hello. I'm trying to find ways to... pay tribute?",
    "swampcook greeting1 answ": "A-ha~! Tribute! Ha-ha~! Very funny, obaru! There is no need to pay tribute to a snake's fangs!", //"Obaru" - in this context means child; stranger; person with no relevance
    "swampcook greeting2": "Not tribute, then. I'm just looking for ways to help out around here.",
    "swampcook greeting2 answ": "Ahh, help? A-ha~! Snake's fangs are slow to sharpen! But if obaru wants to help, then I will be happy to judge! Now what would I ask of you...! Oh, a-ha~! Yes! Rock meat!",
    "swampcook help": "Rock meat...? Are you sure you need meat? It looks like you have plenty already.",
    "swampcook help answ": "Sosso! Obaru has eyes but no ears! I need different meat! You have seen those large walking rocks near the falling water, yes? Crack those rocks and bring me the meat from inside! A-ha~! If I am right, I will need no less than three score rock meat! Bring them to me! And I shall help you to sharpen the snake's fangs!", //"Sosso" - in this context means a foolish person
    "swampcook deliver": "I've got 60 of those, um, 'rock meats' you wanted.",
    "swampcook deliver answ": "A-ha~! Good job! If kazoku could do this, maybe kazoku can sharpen the snake's fangs! But first, you must know the snake! Only then can you sharpen it's fangs!", //"Kazoku" - in this context means community member, helpful person
	"swampcook deliver not": "A-ha~! Sosso obaru! I think you may want to check again!",
    "swampcook know": "Know the snake? Sharpen it's fangs? Are you saying that if I am to help out, I need to know more about who I'm helping?",
    "swampcook know answ": "Ha-ha~! There are two who could stand to be sharpened! But before kazoku can know of a part, we must talk of the whole! "
        +"Come, grab a piece of meat! We shall work while we talk! You may even learn something!",
    "swampcook yeslore": `What can you tell me about, uh, the "whole of the snake?"`,
    "swampcook yeslore answ": "Ah~! It's heart! It's soul! It's head! It's body! What would you like to know?!",
    "swampcook history": "Tell me about the... heart of the snake?",
    "swampcook history answ": "Haa~! Heart of the snake lies in it's first head! A strong man! Fierce man! It is said he wore the head of snakes on his fist! It is why we are the snake's fangs!",
    "swampcook history1": "Okay... so what?",
    "swampcook history1 answ": "Ahh~! That heart! That drove the next head! And the next! More strong! More fierce! Snake must be bigger! Must be stronger!",
    "swampcook history2": "So what happened?",
    "swampcook history2 answ": "The snake grew big, as did it's fangs! But! The prey didn't! The prey grew smaller, until all that was left was snakes! And now!? The zalgo bite at our soul.",
    "swampcook history3": "I still don't understand what you're trying to say.",
    "swampcook history3 answ": "Ah~?! Tribe grew too big! Swamp too dangerous now! Now tribe grows small! And danger only stronger!",
    "swampcook historyend": "I've learned all I think I'm going to about the history of the Snake Fang tribe.",
    "swampcook historyend answ": "A-ha~! Lesson to be learned! What else would you like to know?!",
	"swampcook surround": "Tell me about... the soul of the snake?",
    "swampcook surround answ": "Ahh~! The lands! They are the soul! But it used to be larger! The mountain! The plains! The woods! The bay! All used to be with the snake's soul!",
    "swampcook surround1": "Oh, I actually came from the mountains.",
    "swampcook surround1 answ": "Ha-ha~! Then you know already! Northwest, where the walking rocks and falling water are!",
    "swampcook surround2": "There are plains around here?",
    "swampcook surround2 answ": "Ahh~! Yes! Southeast! The snake would hunt! But the snake split! And now no snakes go to the plains!", //There is a second tribe, of survivors who left the Snake Fang Tribe, and any who go there are banished
    "swampcook surround3": "You're going to have to be a ~lot~ more specific about what woods you're referring to.",
    "swampcook surround3 answ": "Ha~! You are right! South of the falling water! The wet woods! That was where we gathered! But now?! It is just home of the walking rocks!",
    "swampcook surround4": `What do you mean, "the bay"?`,
    "swampcook surround4 answ": "A-ha~! Far to the north! Many spice and meat and metal and leather come from there! From very far away! It good place to go! To leave!",
    "swampcook surroundend": "I've learned enough about the ares surrounding the swamplands.",
    "swampcook surroundend answ": "A-ha~! Maybe you will see those lands some day!",
	"swampcook chief": "What can you tell me about the head of the snake?",
    "swampcook chief answ": "A-ha~! Very strong! Very aggressive! Quick to bite!",
    "swampcook chief1": "Are you ~just~ telling me about snakes?",
    "swampcook chief1 answ": "Ha~! Silly kazoku! No! Snake's head used to be calmer! But now a new head!",
    "swampcook chief2": `A... new head? What happened to the "old" head, then?`,
    "swampcook chief2 answ": "Ha-ha~! The same thing that happens to every head! But the snake laid no eggs! The kin becomes the head!",
    "swampcook chief3": "So the old, less aggressive chief died? And because they had no children, a sibiling became the new chief?",
    "swampcook chief3 answ": "Haa~! Kazoku has ears! Yes! And old problems are new again! But the head of the snake just bites back!",
    "swampcook chiefend": "Okay. I've learned all I think I can understand about the tribe's chief",
    "swampcook chiefend answ": "Ha~! A dramatic tragedy! But that is life!",
	"swampcook people": "What can you tell me about the body of the snake...?",
        "swampcook people answ": "A-ha~! That is me! You! All of us! Maybe you have already seen our bartermaster?! Or would you rather just learn of the unsharpened fange?!",
	"swampcook cook": "Tell me about yourself.",
    "swampcook cook answ": "A-ha~! I am an open book! But you've already helped me! It would be better to learn of someone else!",
	"swampcook cook2": "Can you at least tell me where you get your meat from?",
    "swampcook cook2 answ": "We kill zalgo! Turtle when we can! Alligator when we must! We do not seek snake! We kill that zalgo that comes! They always do...!"
        +"\n\n*[The cook abruptly stops talking, then clears his throat and hums questioningly at you]*", //"Zalgo" - in this context means dangerous thing
	"swampcook trader": "What can you tell me about the... bartermaster?",
    "swampcook trader answ": "Ahh, she runs the stall near the front of the camp! I give her many meat to barter with! And in return she gives me the local wild to use!",
    "swampcook trader1": "Most people would just call that a merchant or trader, especially if they're just selling what they were given.",
    "swampcook trader1 answ": "Ah~, no! Her son gets the wild! Her son didn't have an eye for it! But anyone can learn! He gives some to me! They sell the rest!",
    "swampcook trader2": "But why, though? It seems to me that you're getting a bad deal. What do you get for giving her so much free meat?",
    "swampcook trader2 answ": "Ha~! Because we are kazoku! And oh-! When she finds something special! For my eyes first, she says!",
    "swampcook trader3": "What? How often does the trader find anything special?",
    "swampcook trader3 answ": "Sometimes! Ha~!",
    "swampcook traderend": "Thanks... I guess I've learned enough about the trader.",
    "swampcook traderend answ": "A-ha~! What else can I tell you of?!",
    "swampcook fangs": "Who are the unsharpened fangs you keep referring to?",
    "swampcook fangs answ": "Ahh, one would be the leatherworker next door! But first! Across the hutfield is our clothier! He is the first one you should sharpen! The old woman is more likely to break than sharpen, a-ha~!",
	"swampcook tailor": "What do I need to know about the clothier?",
    "swampcook tailor answ": "Ha~! Very stressed man! He makes the cloth!",
    "swampcook tailor1": "Okay, so you just mean a tailor.",
    "swampcook tailor1 answ": "Ahh, making cloth is very hard! And he is more than that! He mends, too!", //mends people, i.e., is the tribe's doctor
    "swampcook tailor2": "I... see. Is there anything more you think I should know, for some reason?",
    "swampcook tailor2 answ": "He has been many things! Very skilled man! He scouted for years! Then used what he learned to make the cloth! But now?! Too much to do! Not enough hands anymore! Not since he taught his family to leave!",
    "swampcook tailorend": "I think that's helpful? Maybe? I probably know enough about the tailor, at any rate.",
    "swampcook tailorend answ": "Ahh?! Maybe I am not telling right?!",
	"swampcook tanner": "You had said there's things I should know about the leatherworker?",
    "swampcook tanner answ": "Ah~! Old woman works skin to leather!",
    "swampcook tanner1": "I would have just called her a tanner, but okay. What about her?",
    "swampcook tanner1 answ": "She is hurt! Worn! Breaking! Inside and out! Heart and hands! Age has been cruel! In many ways!",
    "swampcook tanner2": "That's rough, buddy. Is that why you help process leather for her?", //reference to Avatar, the Last Airbender
    "swampcook tanner2 answ": "Ha~! Yes! Every piece of bad leather makes her feel bad! I can help! But only so much!",
    "swampcook tannerend": "Alright. I think I might have an idea of how I can help the tanner.",
    "swampcook tannerend answ": "A-ha~! Good kazoku! But remember! Help the clothier first!",
	"swampcook peopleend": "I think I've learned all I need to about the people of the Snake Fang tribe.",
    "mofu#swampcook peopleend": "I think I've learned all I need to about the lizardfolk of the Snake Fang tribe.",
    "swampcook peopleend answ": `Ha~! If you are sure! Then I shall tell you no more! Go across the hutfield! Speak to the clothier! Tell him "tumana"! He should listen then! I will talk to the leatherworker! For you!`,
    "swampcook whycrab": "There's just one thing I don't understand, though. How does crab-erm, rock meat help you? There's plenty of cured meats around already.",
    "swampcook whycrab answ": "A-ha~! A man must have some secrets! A-ha-ha~!",
    "swampcook whycrabpress": "Oh, knock it off with the fake laughter! Be honest with me, for once! Tell me what's going on!",
    "swampcook whycrabpress answ": "*[The cook stops smiling and lowers his voice]*"
        +"\n\nI do not lie. Not with laughter. Not with help. I choose to be here. Now. Living. Helping. If I run away, I am not living. If I am not laughing, I am not living. If I am not helping, I am not living. And if I die here? Die helping? Die laughing? Then I die living. So now you be honest? Not to me. To you. What do you live for? What do you laugh for? What will you die for? I wonder. Will you run away? Or will you smile?",
	"swampcook whycrabdrop": "Fine. I doubt I'd understand what you were saying anyway.",
    "swampcook whycrabdrop answ": "A-ha~?!",
    "swampcook nolore": "I really don't think I want to know about whatever it is you're talking about. Can you please just tell me who I can help next?",
    "swampcook nolore answ": `Sosso! Sad kazoku! But okay! The first is the clothier across the hutfield! Tell them "tumana"! After helping, go to the leatherworker in the hut next door!`,
    "swampcook liked": "How are things going for you?",
    "swampcook liked answ": "Menaka kazoku! I am good! For you sharpen the snake's fangs! That is all I need!", //"Menaka" - in this context means cute, precious
    "swampcook noloreteach": "Do you think you could teach me how to make the cured meats I've seen hanging around the workhut?", //for learning the jerky recipes if the player skips lore
    "swampcook noloreteach answ": "A-ha~! Happily, kazoku! Grab a piece! And do as I do!"
        +"\n\n*[The cook's odd phrases, loud voice, bizarre cadence, and constant singing make it hard to understand what he's saying, but by following along with his actions, you pick up on how to make jerkies from the meats of the swampland cratures.]*",
    "swampcook obaru": "Uh... obaru? What is obaru?",
    "swampcook obaru answ": "Ha~! You are obaru! Silly obaru!",
    "swampcook kazoku": "Okay, what is kazoku?",
    "swampcook kazoku answ": "A-ha~! We are kazoku! Silly kazoku!",
    "swampcook sosso": "Are you just going to keep saying words at me I don't understand? What does sosso mean?",
    "swampcook sosso answ": "Ha~! Okay! In your tongue, sosso means...! Fool?! Yes! Fool! You are being the fool!",
    "swampcook zalgo": `Are the "zalgo" usually a threat?`,
    "swampcook zalgo answ": "Ahh~, yes! That is what zalgo means! A threat! We must always be ready! But it's harder now! Not that it was ever easy! Ha-ha~!",
    "swampcook menaka": "Should I even bother trying to ask what menaka means?",
    "swampcook menaka answ": "A-ha-ha~! Is good thing!",
    "swampcook tumana": "And just what, pray tell, is tumana?",
    "swampcook tumana answ": "Tumana! Yes! Tell it to the clothier!",
	//
    "swamptailor description 1": "Approaching the tailor's workhut, you glance inside to see an fidgety man quickly moving between multple tasks. He seems to be talking to somebody in hushed tones, but as you get closer, you realize there's nobody else around.", //setup description for the initial dialogue
    "swamptailor description 2": "As you approach the tailor's workhut, you see he's already putting down whatever task he was working on and moving outside to meet with you.", //for in between the initial dialogue and completing his portion of the quest
    "swamptailor description 3": "You approach the tailor's workhut, knocking loudly at the door to get his attention over his relentless fretting about the place.", //for after completing his portion of the quest
	"swamptailor interrupt": "*[knock on the workhut door]*", //the tailor will winge to himself until the player makes their presence known
    "swamptailor interrupt answ": "-and how am I- "
        +"\n\n*[Upon realising you're there, the tailor drops what they were doing and dives behind a nearby table, knocking it's contents to the floor. They slowly scramble to their feet while reaching futilely for some sort of weapon]*\n\n"
        +"What? Who are you! Why are you here! How did you get here!",
    "swamptailor listen1": "*[Wait for the tailor to notice you]*", //start of the winge loop
    "swamptailor listen1 answ": "-boil the linen, he says, as if that'll- " //"Just boil the linen, he says, as if that'll solve the problem"
        +"\n\n*[The tailor puts down some sewing tools and moves to futz with a bubbling pot near the fireplace]*",
    "swamptailor listen2": "*[Wait for the tailor to notice you]*",
    "swamptailor listen2 answ": "-if she think's it's so easy why doesn't she-", //"If she thinks it's so easy why doesn't she take care of the scout's wounds?"
    "swamptailor listen3": "*[Wait for the tailor to notice you]*",
    "swamptailor listen3 answ": "-I'm a tailor, not a doctor, for-"	//reference to McCoy's catchphrase in Star Trek: The Original Series
        +"\n\n*[The tailor moves away from the pot and to a table where they begin stripping old cloth]*",
    "swamptailor listen4": "*[Wait for the tailor to notice you]*",
    "swamptailor listen4 answ": "-not my fault that they-", //"It's not my fault that they got ambushed"
    "swamptailor listen5": "*[Wait for the tailor to notice you]*",
    "swamptailor listen5 answ": "-if they had better-" //"Maybe if they had better armor, they would have survived"
        +"\n\n*[The tailor stops mid-cut to paw through a bundle of plants before turning back around to the pot near the fireplace]*",
    "swamptailor listen6": "*[Wait for the tailor to notice you]*",
    "swamptailor listen6 answ": "-think I can just fix-", //"Do they think I can just fix her wounds because bandages are made of cloth?"
    "swamptailor listen7": "*[Wait for the tailor to notice you]*",
    "swamptailor listen7 answ": "-the others made sure she got-" //"At least the others made sure she got away"
                    +"\n\n*[The tailor turns away from the pot, grabbing some loose nearly strips of cloth and a needle and thread begins trying to stitch them together]*",
    "swamptailor listen8": "*[Wait for the tailor to notice you]*", //loop point, just force interrupt at this point if the loop breaks dialogue
    "swamptailor listen8 answ": "-need some fresh cloth, or else-", //"We need some fresh cloth, or else the wounds will just get worse"
    "swamptailor cookword": `Sorry! The cook sent me! He told me to tell you "tumana"!`,
    "swamptailor cookword answ": "Well did he also tell you to scare me half to death!? "
        +"\n\n*[The tailor stops flailing and warily steps out from behind the knocked over table]*\n\n"
        +"A strange ken, dressed strange, smells strange. Just who even are you!? Are you a ken of the cook's?",
	"swamptailor help": "His... ken? Not at all. Honestly, it was hard to even understand anything he was telling me half the time, but he said that you'd listen to me if I said that.",
    "swamptailor help answ": "*[The tailor exhales a deep sigh]*\n\n"
        +`Oh course he had to do it like this... I have no reason to trust you, but "tumana" means fertile grounds in his tongue, and even if you knew that, there's no reason you'd say that to me. So if I had to guess, I'd think he was trying use that to tell me in his own way that not only has he vetted you and found you at least passingly capable, but that you're going to be the one getting flax for me. Two hundred bundles should be enough to get started on the bare minimum of what I need. Now go on, off with you now, shoo, time is bleeding out.`, //reference to the Adult Swim Infomercial "Broomshakalaka"
    "swamptailor flax": "Wait a second! What is flax, and why am I getting it for you?",
    "swamptailor flax answ": "*[The tailor exhales another deep sigh]*\n\n"
        +"You break my concentration, put me in a panic, make a mess of my workspace, and now you're saying you don't even know one of the most valuable naturally-growing plants on the upper side of the great river basin? Of course. Why would I expect ~competent~ help. Especially from an outsider like you. Look- "
        +"\n\n*[The tailor bends down and picks up a long thin plant with blue flowers]*\n\n"
        +"-THIS is flax. Go up in the mountains, find more, and bring it to me. Two hundred bundles. Thank you goodbye.",
    "swamptailor deliver": "I've managed to collect all 200 bundles of flax plants that you wanted.",
    "swamptailor deliver answ": "You did? I... I'm sorry, it was unkind of me, the way I spoke to you before. Please understand, these plants are going to be used to make fresh bandages, and without them... I'm not sure I would have been able to do much of anything trying to reuse fraying rags. I can only hope you were quick enough. I know it's untoward of me to even consider asking this of you after you've already done the hardest part, but could you spare some additional time and help me begin to process these into usable linen cloth? Even if you don't know what do to, which I'm fairly certain you don't, an extra pair of hands makes all the difference in the world, and you might be able to make linen yourself afterwards too. "
        +"\n\n*[The tailor teaches you how to process flax into linen cloth]*",
	"swamptailor deliver not": "You did? Where are they, then? Please, I ~need~ those plants. Every hour counts.",
    "swamptailor liked": "Is there anything I can do to help you out today?",
    "swamptailor liked answ": "No, friend, although I appreciate your patience and your concern. As full as my hands are, as full as they always are, I know your time and skills are better spent elsewhere.",
	//
    "swamptanner description 1": "You approach the tanner's workhut to find the old woman with a scowl on her face standing next to a rack stretching drying leather."
            +"Her hands are visibly shaking, an apparent sign of wear and old age, as she goes about her work.", //before completing the first delivery.
    "mofu#swamptanner description 1": "You approach the tanner's workhut to find the old woman with a scowl on her face standing next to a rack stretching drying leather."
            +" Her hands are visibly shaking while her tail is dull in color and thin, an apparent sign of wear and old age, as she goes about her work.",
    "swamptanner description 2": "You approach the tanner's workhut, finding her with meticulously fleshing the alligator skins you brought her earlier. In spite of her clear and deliberate effort, her unsteady hands make deep gouges in the hide like that of an amateur first learning how to clean the skin.", //for after completing the first part of the delivery
    "swamptanner description 3": "You approach the tanner's workhut. The old woman is sitting down, rubbing her knuckles with a grimace on her face. Piles of partially-processed skins litter the hut, rotting untreated in the heat. As she looks up at you, her expression softens, as if trying to hide her pain.", //description changes after making the second delivery and finishing her part of In Times of Need
	"swamptanner unknown": "Excuse me, are you the leatherworker? I was told that I should come see you.",
    "swamptanner unknown answ": "Yes. That would be me. And I know of you -- but I do not know you, nor do I want your help. I need not the blood of the young on my conscience.",
    "swamptanner help": "I'm sure I can handle whatever tasks you need of me.",
    "swamptanner help answ": "Were the young always so eager to die? Fine. If you shan't be wary, then be the fool. Skin five dozen alligators, or feed the bog trying.",
    "swamptanner deliver 1": "I've got the 60 alligator skins you requested.",
    "swamptanner deliver 1 answ": "You did!? Ah...  \n\n*[The old woman stands up, and with shaky yet strong hands, takes the alligator skins from you, staring at you as she does]*\n\nMy eyes are not as good as they used to be. But now that I see you... You have a strength within. A courageous spirit burning bright; a warrior's heart beating strong. She does too.",
    "swamptanner deliver 1 not": "My eyes may not be as good as they used to be, but I can still count. This is not five dozen, child.",
    "swamptanner known": `Who is "she"?`,
    "swamptanner known answ": "The person I needed these skins for. She needs new armor if she's going to survive out there, next time. I will be honest, child: if I am to make her new armor, I am in need of more; these hides can protect, but not alone. I will need the skins of five dozen snakes as well. But I cannot ask you to go and risk your life again for them. I have seen too many children already...", //"already die trying."
    "swamptanner deliver 2": "You don't need to worry any longer. I have the 60 snake skins you need.",
    "swamptanner deliver 2 answ": "Child... You truly have a mighty soul." 
        +"\n\n*[The old woman stands up, and with ever shaky hands, takes the giant snake skins from you, staring at you as she does]*\n\n"
        +"My eyes are not as good as they used to be. But now that I see your armor... I know not how you survived such brutal attacks. Come. I will teach you how to process the skins you've brought. Surely they will be stronger than whatever it is you're wearing. I may even have some old turtle shells you could practice with. Their shells are very tough, but difficult to... "
        +"\n\n*[The old woman teaches you what you need to know in order to process alligator and giant snake skins, as well as turtle shells]*",
	"swamptanner deliver 2 not": "Child... It is okay, you need not lie nor risk your life. You have done enough already. We will manage. We always have.",
    "swamptanner liked": "Just checking in. Is there anything more I can do to help you?",
    "swamptanner liked answ": "Ahh, you are a good child, and a strong warrior. Warriors such as you need not concern yourself with the worries of an old woman.",
	//
    "swampscout description 1": "You see a young woman lying in a cot near the door. Her chest is covered in worn bandages stained with old blood,"
        +" her arms covered in cuts and abrasions, and her lower half obscured by a blanket. The smell of rot gets stronger as you approach her.",
    "swampscout description 2": "You see the scout lying in a cot near the door. Her chest is covered in worn bandages stained with fresh blood,"
        +" her arms covered in cuts and abrasions, and her lower half obscured by a blanket. The smell of rot gets stronger as you approach her.", //description changes after meeting her
    "swampscout description 3": "You see the scout lying in a cot near the door. Her chest is covered in fresh bandages stained with fresh blood,"
        +" her arms covered in bruises and scars, and her lower half partially obscured by a blanket, revealing empty space where her right leg used to be.", //description changes after she teaches the player foraging
    "swampscout description 4": "You see the scout lightly sleeping in a cot near the door. Better to just let her rest.",
    "mofu#swampscout description 1": "You see a young woman lying in a cot near the door. Her chest is covered in worn bandages stained with old blood,"
        +" her arms covered in cuts and abrasions, and her lower half obscured by a blanket. The smell of rot gets stronger as you approach her.",
    "mofu#swampscout description 2": "You see the scout lying in a cot near the door. Her chest is covered in worn bandages stained with fresh blood,"
        +" her arms covered in cuts and abrasions, and her lower half obscured by a blanket. The smell of rot gets stronger as you approach her.",
    "mofu#swampscout description 3": "You see the scout lying in a cot near the door. Her chest is covered in fresh bandages stained with fresh blood,"
        +" her arms covered in bruises and scars, and her lower half partially obscured by a blanket, revealing empty spaces where her tail and right leg used to be.",
	"swampscout meet": "Hello? Sorry to bother you, I just wanted to introduce myself.",
    "swampscout meet answ": "*[The young woman listlessly turns her head and smiles meekly at you]*\n\n"
        +"I've heard of you already. Our leader said we may have a new den kin joining our ranks. It's been a while since... I last saw it happen."
        +" I was just a kid then. And now look... at him, trying to help everyone even now...",
    "swampscout lore1": "Are you alright?",
    "swampscout lore1 answ": "Forgive me if my speech is unclear or absurd. I've been in a state of limbo since... I don't even know how long ago it was."
        +" It feels like yesterday. But it also feels... like it was years ago. Like I've been living in this cot forever...", //refernce to Pathologic
    "swampscout lore2": "What happened?",
    "swampscout lore2 answ": "Oh. I figured you must had heard... "
        +"\n\n*[The young woman listlessly turns her head away and stares off into the distance]*\n\n"
        +"It had been a rough few years: the amount of good... huntable meat in the swamps was dwindling. Natural herbs and vegetables were growing more scarce... "
        +"every year. And the snakes were... creeping into the camp more often. We had posted guards, but they were so fast and quiet, we... "
        +"often wouldn't notice they were gone until the sun rose.",
    "swampscout lore3": "*[Let her continue]*",
    "swampscout lore3 answ": "Our current chief, the brother... to our last chieftan's bondmate and at the former... huntmaster, decided that the best option was"
        +" to sent hunting parties out into the... swamp, to find the snake's den, so that we could stop their... attacks in the middle of the night."
        +" The snake attacks had been... intensifying under his time as huntmaster, and he considered it his destiny to... drive them from the swamp.",
    "swampscout lore4": "*[Let her continue]*",
    "swampscout lore4 answ": "Weeks went by, with our supplies... dwindling with them. Groups that should've been gathering or..."
        +" scouting new hunting spots were searching for snake dens that didn't exist, and deaths... became an almost daily occurance from unskilled scouts pushed to"
        +" explore past their bounds. No snakes that big could hide... their nest in a bog this small anyway. We tried to tell him, but no, we dare not..."
        +" challenge the chief's honor by questioning his rule. It didn't take long before some people started talking about... leaving for the great plains southeast of here.",
    "swampscout lore5": "*[Let her continue]*",
    "swampscout lore5 answ": "The chief was angry. He... banished the lot of them, saying they'd be better off... as bog feed than weakening the tribe."
        +" And so we were split. Many artisans, scouts, and... warriors went that night. My brother went with them, as did our... doctor, our blacksmith, and the tailor's sister."
        +" Even though I'm just... a scout, I had wanted to be a warrior. I was fully loyal to... our chief's vision, at the time. I thought might made right, that force made security."
        +" I wonder... if they survived, if they made something new down there... I wonder what life I could have lived...",
    "swampscout lore6": "*[Let her continue]*",
    "swampscout lore6 answ": "Well, with so much of our... people gone, there were less eyes to watch the gate, less hand to hold the... spears, less ears to the ground."
        +" It became necessary to... scale everything down, pull the walls in, and turtle up. Everyone had double- and triple-duty. And yet the hunt... for the snakes continued."
        +" A hunt across the bog with naught but ghosts to watch over us... ...as the snakes bore down on us...",
    "swampscout lore7": "I'm sorry all that happened.",
    "swampscout lore7 answ": "I thought myself strong. I thought that... to live meant to be strong. To stand up to... death. But now... Everything that lives is destined to end."
        +" To live in pain, in... a never-ending spiral of life and death...", //reference to the opening of Nier: Automata
    "swampscout lore8": "Wow...",
    "swampscout lore8 answ": "*[The scout listlessly turns her head towards you]*\n\n"
        +"I'm sorry. I just met you and I'm rambling about... this of all things. We can talk about something... else. I've spent a lot of time in the..."
        +" swamps, there's some interesting things... growing out there.",
    "swampscout generic": "Is there anything I can do for you?",
    "swampscout generic answ": "No... No, time is the only help for me at this... point. But sitting and talking with me... helps. Thank you.",
    "swampscout help": "Here, I brought you a healing potion to help ease your pain.",
    "swampscout help answ": "Oh... Thank you. Hopefully this'll... help me get some sleep.",
    "swampscout help not": "I'm sorry, can you... show me what you're giving me?",
    "swampscout foraging": "I would actually be really interested in hearing about what things are growing in the swamp.",
    "swampscout foraging answ": "Alright... Sit down on the bed, and I'll tell you... about what I've seen over the years.",

    "rat 1 description": "You see a strangely short person, shorter than even a dwarf, wearing a way too oversized trenchcoat. At first you think it might be a kobold "
                        +"in disguise, but then you notice whiskers on its face.",
    "rat 1 who": "And who are you?",
    "rat 1 who answ": "A nobody-nobody. You can ignorat me, yes-yes.",
    "rat 1 expose": "Pull the trenchcoat and reveal the creature",
    "rat 1 expose answ": "When you grab and pull the trenchcoat, it reveals three wolf rats, standing one atop the other. "
                        +"The second their snouts are exposed, they skedaddle away before anyone could possibly catch them.",

    "rat last description": "You see a strangely tall person, wearing a trenchcoat. At first you think it might be a group of three kobolds "
                           +"in disguise, pretending to be a human, but then you notice whiskers on its face.",
    "rat last expose": "Pull the trenchcoat and reveal the creature",
    "rat last expose answ": "When you grab and pull the trenchcoat, it reveals a whopping nine wolf rats, standing one atop the other. "
                           +"The second their snouts are exposed, they skedaddle away and disappear in a hole in the nearby wall. Right after that you hear some shouts, clang of weapons, "
                           +"and then a few angry words. Sounds like this stupid chase ended with them escaping in the worst possible place and getting killed by some startled guards.",

    "guild receptionist description": "Behind the long counter, an elf with ink-stained fingers sorts piles of reports without even looking at them. "
                                     +"Somehow, she still notices every newcomer the moment they walk in.",
    "guild hello": "Hello. What do I need to do to work here?",
    "guild hello answ": "Welcome to the Adventurers' guild! To take contracts, you need to be registered. We take anyone who can hold their own (level 5 at least), "
                       +"and the paperwork costs 5 silver. Members start at rank F and work their way up with contracts and rank exams.",
    "guild ranks": "How do ranks work?",
    "guild ranks answ": "Ranks go from F to E, D, C, B, A, and finally X, for the very best. Each contract you finish gives you guild experience. "
                       +"Once you have enough, come to me and I'll set up your exam: you fight one of our examiners, and if you win, you rank up. "
                       +"Higher ranks get better contracts, more of them at once, and a few other perks. Rank B members can even sleep in the bunks upstairs.",
    "guild contracts": "What kind of contracts do you have?",
    "guild contracts answ": "Pest control, hunting, gathering, deliveries... The board is renewed every Monday, and higher ranks see more of it. "
                           +"You can hold three contracts at once at first, more once you reach ranks C and A. If one turns out to be too much, you can give it up.",
    "guild remember": "I'd like to register. I already know how it works here.",
    "guild remember answ": "*She looks up from her papers and stares at you for a long moment* ...Have we met? No, I'd remember. "
                          +"But you talk like a veteran. Tell you what: no fee for you. Here's your card, rank F, for now. "
                          +"And if you're as good as you sound, I can set up your exams whenever you're ready.",
    "guild register": "Register at the guild (5 silver)",
    "guild register answ": "*She takes the coins and hands you a small card with your name and a large F on it* Welcome aboard! The board is right over there.",
    "guild register not": "Sorry, but I can only register people who reach level 5 and can pay the 5 silver for the paperwork.",
    "guild exam E": "I'd like to take the exam for rank E",
    "guild exam E answ": "Already? Good! Your examiner is waiting in the training yard. Don't worry, they won't hit too hard.",
    "guild exam D": "I'd like to take the exam for rank D",
    "guild exam D answ": "The examiner for rank D is a ranger, she'll see if you can keep up. The training yard is all yours.",
    "guild exam C": "I'd like to take the exam for rank C",
    "guild exam C answ": "Rank C is where things get serious. One of our knights will test you. Good luck!",
    "guild exam B": "I'd like to take the exam for rank B",
    "guild exam B answ": "For rank B, you'll face a mercenary captain. She doesn't do friendly spars, so be ready.",
    "guild exam A": "I'd like to take the exam for rank A",
    "guild exam A answ": "Rank A... Very few get this far. One of our elite will meet you in the yard. Please come back in one piece.",
    "guild exam X": "I'd like to take the exam for rank X",
    "guild exam X answ": "*She puts down her quill* The guild master wants to test you in person. Nobody has passed this one in years.",
    "guild reinstate E": "I held rank E here once. Can you put me back on the rolls? (4 silver)",
    "guild reinstate D": "I held rank D here once. Can you put me back on the rolls? (8 silver)",
    "guild reinstate C": "I held rank C here once. Can you put me back on the rolls? (12 silver)",
    "guild reinstate B": "I held rank B here once. Can you put me back on the rolls? (16 silver)",
    "guild reinstate A": "I held rank A here once. Can you put me back on the rolls? (20 silver)",
    "guild reinstate X": "I held rank X here once. Can you put me back on the rolls? (24 silver)",
    "guild reinstate answ": "*She frowns at you, then pulls a dusty ledger from under the counter and leafs through it for a long while* "
                           +"...There's no record of you. And yet you know the examiners by name, and how each of them fights. *She sighs and takes the coins* "
                           +"Fine. The paperwork will say you passed. Just don't make me regret it.",
    "guild mages": "Are there other guilds in town?",
    "guild mages answ": "A few. The Mages' guild is in the grey tower across the square. They asked us to send them anyone who, how did they put it, "
                       +"\"walks with an unusual thread\". *She glances at the cracked hourglass at your belt* I'd say that's you. Ask for the magus.",

    //MAGUS (MAGES' GUILD)
    "forest hermit description": "A thin old man with a long beard and very bright eyes, wrapped in a cloak that was green once. He moves slowly, but nothing escapes him.",
    "forest hermit hello": "Hello? I didn't think anyone lived out here.",
    "forest hermit hello answ": "Nobody does, except me. And now you, for a while. *[He pours you a cup of something that smells of pine]* Sit. People who find this hut "
                             +"usually came looking for something. Or running from something. Which is it for you?",
    "forest hermit world": "Have you always lived here?",
    "forest hermit world answ": "Oh no. I walked a long way before I got tired of walking. East of the forest, past the canyon, the trees grow so tall that the sky "
                              +"disappears: people call that place the Motherwood. And south, past the river, there are swamps where people live on stilts and hunt things "
                              +"you wouldn't believe. Go and see them, while your legs still carry you.",
    "forest hermit herbs": "What are all these herbs for?",
    "forest hermit herbs answ": "Teas, poultices, and a few things that are none of your business. *[He chuckles]* Here, take these seeds. Moonpetals: they only open "
                              +"under the full moon. There's a grove in this forest where they grow wild, if you know how to look for it. When you can tell a moonpetal "
                              +"from a weed in the dark, you'll find it.",
    "magus description": "The head of the Mages' guild sits behind a desk buried under scrolls, in robes the colour of ash. "
                        +"Their eyes keep following something in the air that nobody else seems to see.",
    "magus hello": "Hello. Is this the Mages' guild?",
    "magus hello answ": "It is, what's left of it in this town. *[The magus looks up, then freezes, staring at something just above your shoulder]* "
                       +"...Well, well. The priestess sent you, didn't she? She told me about a thread that broke.",
    "magus fate": "The priestess said my fate was twisted. Can you read it?",
    "magus fate answ": "*[The magus traces something in the air with a finger, as if following a string]* Twisted is a kind word. Your thread was cut, cleanly, "
                      +"on the day you should have died. And then it was tied back together by something that doesn't spin threads, but turns them back. "
                      +"*[Their gaze drops to the cracked hourglass at your belt]* That, I'd wager. I've only read about such things. "
                      +"Whatever it is, it left a crack in you as well, and mana leaks through cracks. If you want to know whether you can use it, sit in the circle.",
    "magus magic": "Could I learn magic?",
    "magus magic answ": "Anyone can learn the words. Few can feel what the words move. Before I teach you anything, you'll have to feel mana on your own: "
                       +"sit in the circle over there and listen. If you can't keep your mind still for a few hours, you'll hear nothing, so learn to meditate first.",
    "magus circle": "What should I do in the circle?",
    "magus circle answ": "Sit, breathe, and stop thinking. The circle gathers what little mana drifts through the tower. A calm mind feels it, like a draught in a closed room; "
                        +"a restless one only gets a sore back. Once you've felt it, come back and I'll open the way for you. For 5 silver: chalk, candles and silver dust aren't free.",
    "magus awaken": "I felt it. Please awaken me. [5 silver]",
    "magus awaken answ": "*[The magus has you kneel in the circle, presses a cold hand to your forehead and speaks a single word]* ...There. Open your eyes. "
                        +"That faint pressure behind them is your mana. It isn't much yet, but it grows as you use it. I've taught you five simple spells: "
                        +"Spark and Mend you'll cast on your own in a fight, Ward when danger is close, and Warmth and Light are for the road. Welcome to the guild, novice.",
    "magus reinstate Apprentice": "I passed the trial of the apprentice in another life. Will the guild take my word for it? (4 silver)",
    "magus reinstate Journeyman": "I passed the trial of the journeyman in another life. Will the guild take my word for it? (8 silver)",
    "magus reinstate Adept": "I passed the trial of the adept in another life. Will the guild take my word for it? (12 silver)",
    "magus reinstate Magus": "I passed the trial of the magus in another life. Will the guild take my word for it? (16 silver)",
    "magus reinstate Archmagus": "I passed the trial of the archmagus in another life. Will the guild take my word for it? (20 silver)",
    "magus reinstate answ": "*[The magus follows something in the air around you, a thread only they can see, back and back]* "
                           +"Yes... the trials left their mark on you, even if the world forgot them. Take your rank back. The fee is for the ink, nothing more.",
    "magus recognise": "I'd like to join the guild.",
    "magus recognise answ": "*[The magus looks at you, then at the air around you, and frowns]* Your mana is already open. Someone awakened you, and yet nobody here did... "
                           +"*[Their eyes stop on the cracked hourglass at your belt]* Ah. Someone you haven't met yet, then. Or someone you met in a life that didn't happen. "
                           +"Very well: no test and no fee. Welcome to the guild, novice.",
    "magus spells": "How do I get better at magic?",
    "magus spells answ": "Cast. Every spell trains its school: Elementalism, Mending or Warding. Every drop of mana you spend trains your control over it, and your pool grows with it. "
                        +"Mana comes back on its own, faster when you meditate or sleep, and faster still where it runs thick, like old caves. "
                        +"Pick the spells you want ready in a fight; the others you can cast whenever you like, or keep up for as long as your mana lasts.",
    "magus grimoire": "Do you have something I could read? [1 silver]",
    "magus grimoire answ": "*[The magus pulls a thin, battered book from a shelf]* A novice's grimoire. Every apprentice copies one. "
                          +"Read it carefully and you'll learn a sixth spell, Clarity, which helps with studying. One silver, which is the price of the paper.",
    "magus remember": "We've met before, haven't we?",
    "magus remember answ": "*[The magus squints at the air above your shoulder, then goes pale]* That thread. Cut, and tied back... I have read it before. "
                          +"Not in this life, I think. Then you know what I'd tell you, and I won't make you sit in the circle again: the crack is there, "
                          +"and mana leaks through it. Five silver, and I'll open the way.",
    "magus guild": "How does the guild work?",
    "magus guild answ": "Members rise from novice to apprentice, journeyman, adept, magus and, for the rare few, archmagus. The notice board by the door "
                       +"has work for those who want to rise: creatures that feed on mana, to be put down with spells, never steel, and reagents "
                       +"and amethysts for our research. When you've done enough, come to me for your exam: our trials are made for those who fight with "
                       +"spells, and a sword won't get you far in them. Apprentices and adepts can hold one more spell ready, and the librarian upstairs "
                       +"sells copies of our grimoires to those of the right rank.",
    "magus time": "My thread was cut and tied back. Does that change what I can do with mana?",
    "magus time answ": "*[The magus is quiet for a long while, eyes on the knot in your thread]* It does. Time runs past everyone like a river, "
                      +"and nobody can touch the water. But you've been carried back upstream once already, and the current knows you now. "
                      +"There is an old school, chronomancy, that the guild teaches only in books, because nobody could ever cast it. Let me show you "
                      +"the simplest of its spells: thicken the moment around one enemy, and its blows come slower. Practise it, and the rest of the school will open to you.",
    "magus weaver": "I fought the first weaver, in the hollow of ages. It pulled at time like thread.",
    "magus weaver answ": "*[The magus sets down everything in hand]* Then the old accounts were true, and you lived... and turned back to tell it. "
                        +"What it did was no spell of ours: it unravelled the moment itself, and what is unravelled can't be warded. You saw it done, "
                        +"and your thread remembers. Let me help you find the motion again. Few in this guild could survive casting it; you might.",
    "magus exam Apprentice": "I'd like to take the exam for apprentice",
    "magus exam Apprentice answ": "Then go down to the trial hall. An old suit of armour waits there, animated for the purpose. Steel barely scratches it; magic doesn't care.",
    "magus exam Journeyman": "I'd like to take the exam for journeyman",
    "magus exam Journeyman answ": "Your opponent is a duelist of ours, quick enough to step aside from any blade. A spell, though, can't be dodged.",
    "magus exam Adept": "I'd like to take the exam for adept",
    "magus exam Adept answ": "For adepts, I'll conjure wisps: three of them, all at once, and too quick to hit one by one. Think of something that hits them all.",
    "magus exam Magus": "I'd like to take the exam for magus",
    "magus exam Magus answ": "A golem of the tower's own stone. It has stood since the guild was founded, and no weapon has ever dented it. Bring all your mana.",
    "magus exam Archmagus": "I'd like to take the exam for archmagus",
    "magus exam Archmagus answ": "*[The magus is silent for a long time]* There is a construct in the cellar that the founders bound and never dared to wake. "
                                +"If you can unmake it, there is nothing left for this guild to teach you.",

    };

const misc_texts = {
    "go back": "Go back",
    "word tier": "tier",
}

const racial = {
    "human name": "Human",
    "human desc": "The most basic and common race, unique by it's lack of unique characteristics. Average in almost every aspect, yet powerful as a whole.",

    "cat name": "Nekomimi",
    "cat alt name": "Cat person",
    "cat desc": "Nekomimi are a perfect blend of human and cat, equipped with some strengths of both. They have amazing grace and precision, "
                +"being able to always keep their balance, which is further enhanced by their tails, while their ears provide them with very good hearing. They are also incredibly "
                +"good at climbing. On the downside, they are not very resistant to physical attacks. Nekomimi are also slightly shorter and more slender than humans. "
                +"They have stronger preference for meat and fish than humans, but can still enjoy vegetables and fruits. "
                +"Nekomimi are individualistic and whimsical, but can still function in a group if there's a need for it. "
                +"They tend to be very proud, fully aware that their beauty and grace fascinates other races, similarly to elves, but unlike those, they are much easier to please. "
                +"They make some of best dancers, spies, assassins.",

    "dog name": "Inumimi",
    "dog alt name": "Dog person",
    "dog desc": "Inumimi are a perfect blend of human and dog, equipped with some strengths of both. They are agile and don't tire easily, "
                +"but their magical abilities are on average quite low. They are good fighters and great swimmers. "
                +"Inumimi have similar stature to humans and similar dietary preferences. "
                +"They are very social, always easily managing to cooperate with others, "
                +"and they easily form new bonds.",
   
    "mouse name": "Nezumimi",
    "mouse alt name": "Mouse person",
    "mouse desc": "Nezumimi are a perfect blend of human and mouse, equipped with some strengths of both. They are on the smaller side and are very vulnerable physically, "
                +"but they make up for this with their mix of cleverness and cautiousness, while their fantastic sense of smell helps them with finding interesting things (cheese included). "
                +"Their eating habits are almost the same as those of humans, except for almost comical love for cheese. "
                +"They have a reputation of being mischievious. Nezumimi also tend to have decent magical abilities. They are social beings, working well in groups.",

    "fox name": "Kitsunemimi",
    "fox alt name": "Fox person",
    "fox desc": "Kitsunemimi are a perfect blend of human and fox, equipped with some strengths of both. They are intelligent, cunning and agile, with some outstanding magical abilities, "
                +"but are not very strong physically. They are of similar stature to humans, but are more slender. Their dietary preferences are very average, except for"
                +"some strange fascination with fried tofu. Like nekomimi and elves, they have tendency to be very proud, making use of their beauty and grace.",

    "rabbit name": "Usagimimi",
    "rabbit alt name": "Rabbit person",
    "rabbit desc": "Usamimi are a perfect blend of human and rabbit, equipped with some strengths of both. They are perceptive and fast, able to outrun most of the opponents, "
                +"but somewhat vulnerable physically. They are shorter and more slender than humans. They are heavily herbivorous, but can occasionally eat meat if there's no other choice. "
                +"They usually hang up in groups and are very cooperative, but are also rather easy to startle and don't have reputation for bravery.",

    "lizard name": "Lizardkin",
    "lizard desc": "Lizardkin are a blend of humans and lizards. They have large lizard tails and tend to have patches of scales on their bodies, usually on face and/or near their hands "
                + "(unlike kemonomimi, who are limited to ears and tails). Heavy tails often affect their posture, causing a tendency to stand on slightly bent legs. "
                + "They are rare in the mainland and cities, usually living in some far-off marshes and on coasts, where weather is warm and water is plentiful, in tight-knit communities. "
                +" They are good swimmers and hunters, eating whatever they can catch or scavenge.",

    "elf name": "Elf",
    "elf desc": "Old and proud race with long lifespans, slender figures, and love of nature. They have a strong tendency to perceive themselves as better than other races, "
                +"and in many ways they are. Their physical strength is nothing special, but they balance it with good agility and fast reaction times, as well as high dexterity of "
                +"movements. They are taller than humans, easily recognizable in crowd even from afar. Elven diet is centered on fruit and vegetables, with occasional fish, "
                +"but they will eat regular meat if they need it to survive, though they might not enjoy the taste.",

    "half-elf name": "Half-elf",
    "half-elf desc": "Beings born of unions between humans and elves, sharing strenghts of both their parents, though not as pronounced. They tend to be prideful, have long lives, "
                    +"are stronger than elves and more agile than humans. They are not as tall as elves and their ears are not as sharp, making them harder to recognize at first glance. "
                    +"Unlike elves, they view meat with much more favour, which sometimes earns them disappointment from their long-lived ancestors.",

    "dwarf name": "Dwarf",
    "dwarf desc": "Old, proud, and jovial race with somewhat long lifespans, short stature, and great love for the underground. They are very short, very strong, and very resistant. " 
                + "Not being very agile, they mainly rely on shields and armor in combat, with their hammers and axes famous for being masterfully smithed. "
                + "Dwarves are omnivores, eating whatever they can hunt or grow in their caves with what little light can be provided, be it underground beasts, roots, or mushrooms, "
                + "which is helped by their stomachs being as resilient as their entire bodies, allowing them to eat things that would cause a human to fall sick, as well as to drink "
                + "questionable ammounts of alcohol.",

    "half-dwarf name": "Half-dwarf",
    "half-dwarf desc": "Beings born of unions between humans and elves, sharing strengths of both their parents, though not as pronounced. They are strong and resistant, making great fighters and workers. "
                    + "They are often ridiculed as neither parent race considers the other attractive, leading them to usually hide their heritage, "
                    + "which is not especially hard, as they can easily pass for slightly shorter and slightly hairier pureblood humans. "
                    + "Like dwarves, they are omnivorous, though they tend to have more human-like perception of what kinds of food are disgusting.",
};

const ui = {
    "ui create": "Create your hero",
    "ui cosmetic": "Everything in this entire panel is purely cosmetic",
    "ui name selection": "Name (can be changed at any time):",
    "ui gender selection": "Gender presentation (perception, not identity):",
    "ui age selection": "Age (relative to race's aging):",
    "ui height selection": "Height (relative to race average):",
    "ui female": "Female",
    "ui male": "Male",
    "ui ambiguous": "ambiguous",
    "ui female tooltip": "NPCs will assume you to be a woman",
    "ui male tooltip": "NPCs will assume you to be a man",
    "ui ambiguous tooltip": "Some NPCs will assume you to be a woman, some to be a man",
    "ui young": "Young adult",
    "ui adult": "Adult",
    "ui middle aged": "Middle aged",
    "ui short": "Short",
    "ui average height": "Average",
    "ui tall": "Tall",
    "ui confirm": "Confirm",
    "ui race_default_label": "Default race",
    "ui race_furless_label": "Humanoid races",
    "ui race_kemonomimi_label": "Beastkin races",
    "ui sort name": "Sort by name",
    "ui sort value": "Sort by value",
    "ui sort type": "Sort by type",
    "ui show all": "All",
    "ui show equipment": "Equipment",
    "ui show usable": "Usable",
    "ui show other": "Other",
    "ui show favs": "Favs",
    "ui show stats": "Stats",
    "ui show bio": "Bio",
    "ui show tools": "Tools",

    "ui exit": "Exit",

    "option textsize": "Increase textsize for dialogues and activities",
    "option bar outline": "Text outline on xp/stamina/mana/health bars",
    "option tooltip outline": "Text outline in item tooltips",
    "option bed return": "Return to last bed upon defeat",
    "option hardcore regression": "Hardcore: every defeat in combat is death",
    "option remember filters": "Remember message log filters",
    "option dont autoswitch": "Don't autoswitch out from inventory when starting combat",
    "option dynamic message": "Use dynamically updated messages for loot and for location clear xp",
    "option scientific notation": "Use scientific notation for values over:",
    "option fahrenheit": "Use Fahrenheit instead of Celsius",
    "option animate background": "Enable rain/snow/stars animations",
    "option background color": "Enable light-level based background color change",
    "option combat animation": "Enable on-hit / on-appear animations for combat",
    "option skip loading": "Automatically skip the loading screen",
    "option kemonomimi": "Enable kemonomimi mode",

    "ui crafting": "tinkering",
    "ui forging": "forging",
    "ui smelting": "smelting",
    "ui cooking": "cooking",
    "ui alchemy": "alchemy",
    "ui butchering": "butchering",
    "ui woodworking": "woodworking",
};

const bio = {
    "height": "Height",
    "age": "Age",
    "young": "Young adult",
    "adult": "Adult",
    "middle-aged": "Middle-aged",
    "short": "Short",
    "average": "Average",
    "tall": "Tall",
    "race": "Race",
    "gender": "Gender presentation",
    "female": "Female",
    "male": "Male",
    "ambiguous": "Ambiguous"
}

const stats = {
    "strength": "str",
    "strength long": "strength",
    "health": "hp",
    "health long": "health",
    "max_health": "hp",
    "max_health long": "health",
    "health_regeneration_flat": "hp regen",
    "health_regeneration_flat long": "health regen",
    "health_regeneration_percent": "hp % regen",
    "health_regeneration_percent long": "health % regen",
    "health_loss_flat": "hp loss",
    "health_loss_flat long": "health loss",
    "health_loss_percent": "hp % loss",
    "health_loss_percent long": "health % loss",
    "stamina_regeneration_flat": "stam regen",
    "stamina_regeneration_flat long": "stamina regen",
    "stamina_regeneration_percent": "stam % regen",
    "stamina_regeneration_percent long": "stamina % regen",
    "max_stamina": "stamina",
    "max_stamina long": "stamina",
    "max_mana": "mp",
    "max_mana long": "mana",
    "mana": "mp",
    "mana long": "mana",
    "mana_regeneration_flat": "mp regen",
    "mana_regeneration_flat long": "mana regen",
    "mana_regeneration_percent": "mp % regen",
    "mana_regeneration_percent long": "mana % regen",
    "mana_efficiency": "mana efficiency",
    "mana_efficiency long": "mana efficiency",
    "magic_resistance": "magic res",
    "magic_resistance long": "magic resistance",
    "agility": "agl",
    "agility long": "agility",
    "dexterity": "dex",
    "dexterity long": "dexterity",
    "magic": "magic",
    "magic long": "magic",
    "attack_speed": "attack speed",
    "attack_speed long": "attack speed",
    "attack_power": "attack power",
    "attack_power long": "attack power",
    "crit_rate": "crit rate",
    "crit_rate long": "critical rate",
    "crit_multiplier": "crit dmg",
    "crit_multiplier long": "critical damage",
    "stamina_efficiency": "stamina efficiency",
    "stamina_efficiency long": "stamina efficiency",
    "intuition": "int",
    "intuition long": "intuition",
    "block_strength": "shield strength",
    "block_strength long": "shield strength",
    "hit_chance": "hit chance",
    "hit_chance long": "hit chance",
    "evasion": "EP",
    "evasion long": "EP",
    "evasion_points": "EP",
    "evasion_points long": "EP",
    "attack_points": "AP",
    "attack_points long": "AP",
    "heat_tolerance": "heat resistance",
    "heat_tolerance long": "heat resistance",
    "cold_tolerance": "cold resistance",
    "cold_tolerance long": "cold resistance",
    "unarmed_power": "unarmed base dmg",
    "unarmed_power long": "unarmed base damage",
    "armor_penetration": "armor pen",
    "armor_penetration long": "armor penetration",
    "defense": "defense",
    "defense long": "defense",
};

const skills = {
    "Combat": "Combat",
    "Evasion": "Evasion",
    "Equilibrium": "Equilibrium",
    "Swimming": "Swimming",
    "Climbing": "Climbing",
    "Shield blocking": "Shield blocking",
    "Meditation": "Meditation",
    "Running": "Running",
    "Haggling": "Haggling",
};

const locations = {
    "sleep text generic": "Take a nap",
    "sleep text bedroll": "Take a nap on the bedroll",
    "sleep text cot": "Take a nap on the cot",
    "sleep text open cot": "Lie down on an open cot",
    "sleep text straw mattress": "Lie down on the straw mattress",
    "sleep text lean-to": "Curl up under the lean-to by the fire",
    "sleep text undercroft": "Unroll a delvers' bedroll against the wall of the landing",
    "sleep text bed": "Sleep in your own bed",
    "sleep text guild bunk": "Sleep in a bunk of the guild",
    "sleep text inn": "Sleep in your room at the inn",
    
    "craft default": "Try to craft something",
    "craft cook": "Cook something on a campfire",
    "craft kitchen": "Cook something in the kitchen",
    "craft tribe": "Use the tribe's workhuts to craft something",
    "craft artisans": "Rent a workbench in one of the guild workshops",
    "craft workshop": "Work in your own workshop",
    "craft loft": "Work at the bench of your loft",
    "craft overgrown": "Work at the ancient anvils and benches",
    "craft timeless": "Work at the timeless forge",
    "craft courtyard": "Work in the shade of your courtyard",
    "craft stilt house": "Work at the bench over the lagoon",
}

const location_types = {
    "bright desc 1": "A place that's always lit, no matter the time of the day",
    "bright desc 2": "An extremely bright place, excessive light makes it hard to keep eyes open",
    "bright desc 3": "A place with so much light that an average person would go blind in an instant",

    "dark desc 1": "It's dark here, comparable to a bright night",
    "dark desc 2": "An extremely dark place, darker than most of the nights",
    "dark desc 3": "Pure darkness with not even a tiniest flicker of light",

    "narrow desc 1": "A narrow area where there's not much place for maneuvering",
    "narrow desc 2": "A very tight and narrow area where there's not much place for maneuvering",
    "narrow desc 3": "An area so cramped that it's a miracle you can even move",
    "narrow desc 4": "Are you trying to die? One step the wrong way and you will fall to your death!",

    "open desc 1": "A completely open area where attacks can come from any direction",
    "open desc 2": "An area that's completely open and simultanously obstructs your view, making it hard to predict where an attack will come from",

    "thin air desc 1": "Place with thinner air, which negatively impacts your body",
    "thin air desc 2": "Place with very thin air, heavily affecting your body",

    "eldritch desc 1": "This place brings a strong sense of unease",
    "eldritch desc 2": "This place goes against the laws of the world",
    "eldritch desc 3": "Your mind was not made to hold this place, and it knows",

    "rough desc 1": "The loose sand and jagged rocks make it harder to fight effectively",
    "rough desc 2": "A boggy marshland is a terrible location to fight for your life in",
    "rough desc 3": "The muck somehow causes you to slip even while holding you firmly in place",

    "wet desc 1": "Attempting to stay dry in conditions like these is impossible",

    "aquatic desc 1": "Wading in water up to your knees restricts your movement",
    "aquatic desc 2": "With most of your body submerged, it's hard to move",
    "aquatic desc 3": "Fully underwater and with no ground under your feet, the moves you learned on land will help you little",
    "aquatic desc 4": "Crushed by the immense pressure of the oceanic abyss",

    "perilous desc 1": "Littered with sharp and dangerous objects like thorns or broken glass. Every move risks injury",
    "perilous desc 2": "Filled with very sharp and dangerous objects like traps, falling rocks, or the insides of a machine. Every false move puts you in mortal danger",
    "perilous desc 3": "An extremely dangerous place, like a raging inferno or the stomach of a beast. Every move risk certain death",

    "miasma desc 1": "While not harmful, the stench of this area makes you instinctively hold your breath",
    "miasma desc 2": "Noxious fumes are hurting your lungs and irritating your body",
    "miasma desc 3": "Highly poisonous gas fills the area",
    "scorching desc 1": "The sun beats down on the sand and the air shimmers. Every step costs twice the sweat (only while it's hot)",
    "scorching desc 2": "A furnace of a place, where the sand burns through boots and the air hurts to breathe (only while it's hot)",
    "scorching desc 3": "Rock that glows red under a skin of black, and air that blisters: no one was ever meant to stand here, and no skill alone will let you (only while it's hot)",
    "ashfall desc 1": "Grey ash falling like snow, that gets into your eyes and your throat and settles on everything (only while ash falls, and you breathe it)",
    "ashfall desc 2": "Ash so thick the sun is a dim red coin, still warm when it lands, with burning cinders in it. Every breath is a cough (only while ash falls, and you breathe it)",
    "gale desc 1": "Wind that shoves and tugs from every side at once, on rock with nothing but sky around it (only while a gale blows, and your footing doesn't hold)",
    "gale desc 2": "A gale that bends the rock's few trees flat and tears loose stones away, and would take you with them. Every step is a fight for your feet (only while a gale blows, and your footing doesn't hold)",
    "submerged desc 1": "Under the water, every breath you hold runs out. You drown a little more each minute (unless you can breathe under water)",
    "submerged desc 2": "Deep under the sea, in the dark and the cold, where the water presses on your chest. You drown fast (unless you can breathe under water)",
    "frozen desc 1": "Ice underfoot and a wind that cuts through cloth. Your hands go numb and your feet slip (only while the cold reaches you)",
    "frozen desc 2": "A cold that kills, where your breath freezes in your beard and your fingers stop answering. It eats at you every minute (only while the cold reaches you)",
    "bewildering desc 1": "The paths turn back on themselves and the shadows move when you don't look. Your blows and your guard go astray (unless you see through glamours)",
    "bewildering desc 2": "Glamours thick as fog, where three foes stand where there is one and the ground lies about where it is. Nothing you see can be trusted (unless you see through glamours)",
}

const achievements = {
    "achievement rat name": "Rat",
    "achievement rat desc": "Rat? Rat. You got as close as possible to becoming a rat without receiving the Rat God's blessing",
    "achievement trenchcoats name": "Were you expecting kobolds?",
    "achievement trenchcoats desc": "Instead it was a bunch of rats in a trenchcoat~",
    "achievement rat title": "the Rat-adjacent",
    "achievement trenchcoats title": "the Trenchcoat Inspector",
    "achievement not dead yet name": "Not dead yet",
    "achievement not dead yet desc": "Lost consciousness 10 times, and got back up every single time",
    "achievement not dead yet title": "the Undeterred",
    "achievement fate name": "Twisted fate",
    "achievement fate desc": "Learned that your fate broke and remade itself on the day you should have died",
    "region village name": "The Village",
    "region village desc": "The farming village where every life starts: its fields, the mill and the woods around it, pests and wolves at its edge.",
    "region caves name": "The caves",
    "region caves desc": "The cave in the hills near the Village and the tunnels under it, which go deeper than anyone in the Village has dared to follow.",
    "region mountains name": "The mountains",
    "region mountains desc": "The path up from the cave, the camp of the high slopes and the passes above it, where the air thins and the beasts grow larger.",
    "region forest road name": "The forest road",
    "region forest road desc": "The long road through the forest between the Village and the Town, with its dens, its canyon and its lake.",
    "region town name": "The Town",
    "region town desc": "The walled town at the end of the forest road: its square and guilds, its temple and artisans, and the farms outside its walls.",
    "region slums name": "The slums",
    "region slums desc": "The crowded quarter outside the town walls, with its gangs and the sewers beneath it.",
    "region river name": "The river",
    "region river desc": "The river that runs past the Village, its banks downstream, the lake it feeds and the waterfall at its head.",
    "region swamp name": "The swamp",
    "region swamp desc": "The wetlands beyond the waterfall and the tribe that lives in them, far from anywhere else.",
    "region motherwood name": "The Motherwood",
    "region motherwood desc": "The primeval forest past the lake, older than the Town and anything in it, and the ruins it has swallowed.",
    "region starfall crater name": "Starfall crater",
    "region starfall crater desc": "The crater where a star once fell into the Motherwood; strange metal still glints at its floor.",
    "region hollow of ages name": "The Hollow of ages",
    "region hollow of ages desc": "A hollow so deep in the Motherwood that time itself seems to pool in it, home to the oldest creatures of the world.",
    "region undercroft name": "The Undercroft",
    "region undercroft desc": "A hundred floors of old dark under the town, in ten strata, from root cellars to a hollow so vast its walls are lost. Every creature of the world above seems to echo somewhere in it.",
    "memory elder request name": "The elder's request",
    "memory elder request desc": "The village elder wants the fields cleared of wolf rats before letting you go. You can tell him so before he asks.",
    "memory craftsman lessons name": "The craftsman's lessons",
    "memory craftsman lessons desc": "The old craftsman of the village taught you the basics of gathering and crafting, and gave you his old tools. You can tell him so and skip the lesson.",
    "memory charted village name": "Charted: the village",
    "memory charted village desc": "You know every secret of the village by heart: arriving there, you go straight to them",
    "memory charted caves name": "Charted: the caves",
    "memory charted caves desc": "You know every secret of the caves by heart: arriving there, you go straight to them",
    "memory charted mountains name": "Charted: the mountains",
    "memory charted mountains desc": "You know every secret of the mountains by heart: arriving there, you go straight to them",
    "memory charted forest road name": "Charted: the forest road",
    "memory charted forest road desc": "You know every secret of the forest road, the canyon and the lake by heart: arriving there, you go straight to them",
    "memory charted slums name": "Charted: the slums",
    "memory charted slums desc": "You know every secret of the slums by heart: arriving there, you go straight to them",
    "memory charted motherwood name": "Charted: the Motherwood",
    "memory charted motherwood desc": "You know every secret of the Motherwood by heart: arriving there, you go straight to them",
    "memory elder flock name": "The elder's first flock",
    "memory elder flock desc": "The village elder keeps a horn of a ram from the first flock he ever tended, and gives it to those who earn his gratitude. You know its story: telling it to him moves him long before the village trusts you that much.",
    "memory guard drills name": "The guard's drills",
    "memory guard drills desc": "The village guard teaches three standard techniques to those who know the basics. You can ask him for the sparring right away.",
    "memory boar problem name": "The boar problem",
    "memory boar problem desc": "A group of boars from the forest road keeps ruining the town's fields. You can offer the farm supervisor to deal with them before he thinks you strong enough.",
    "memory tribe customs name": "Tribe customs",
    "memory tribe customs desc": "The Snake Fang Tribe greets strangers with a trident. You know how to greet their chief without being taken for an intruder.",
    "memory guild exams name": "Guild exams",
    "memory guild exams desc": "You know how the Adventurers' guild works and how its exams go. The receptionist registers you for free, and you can take the exams up to the highest rank you ever reached without the guild experience.",
    "memory fate reading name": "Fate reading",
    "memory fate reading desc": "The magus of the Mages' guild read your thread: cut, then tied again by something that turns time back. You know the way to the grey tower, and the magus will remember the thread.",
    "memory mages trials name": "Mages' trials",
    "memory mages trials desc": "You know how the Mages' guild tests its members. You can take its exams up to the highest rank you ever reached without the guild experience.",
    "memory altar offering name": "The temple altar",
    "memory altar offering desc": "You made an offering at the temple's altars, and the gods answered. The priestess recognises the warmth of the altars on your soul and lets you make offerings right away.",
    "achievement employer name": "Employer",
    "achievement employer desc": "Hired a first worker",
    "achievement employer title": "the Employer",
    "achievement crew boss name": "Crew boss",
    "achievement crew boss desc": "Employed six workers at once",
    "achievement crew boss title": "the Foreman",
    "achievement many hands name": "Many hands",
    "achievement many hands desc": "Hired 100 workers, over all your lives",
    "achievement many hands title": "of Many Hands",
    "achievement steward name": "Steward",
    "achievement steward desc": "Reached the highest level of Stewardship",
    "achievement steward title": "the Steward",
    "memory familiar faces name": "Familiar faces",
    "memory familiar faces desc": "You have employed the halls' people for long enough to know them at a glance: what each one is good for, and how far they can go. Every hall shows its candidates' traits and potentials.",
    "achievement devout name": "Devout",
    "achievement devout desc": "Made 30 offerings at the temple altar, over all your lives",
    "achievement devout title": "the Devout",
    "achievement registered name": "Registered",
    "achievement registered desc": "Joined the Adventurers' guild",
    "achievement seasoned contractor name": "Seasoned contractor",
    "achievement seasoned contractor desc": "Handed in 50 contracts and commissions in a single life",
    "achievement seasoned contractor title": "the Reliable",
    "achievement rank a name": "Rank A",
    "achievement rank a desc": "Passed the exam for rank A of the Adventurers' guild",
    "achievement rank a title": "the Elite",
    "achievement rank x name": "Rank X",
    "achievement rank x desc": "Passed the exam for rank X of the Adventurers' guild, set by the guild master in person",
    "achievement rank x title": "the Unrivalled",
    "achievement rank magus name": "Magus",
    "achievement rank magus desc": "Passed the exam for the rank of magus of the Mages' guild",
    "achievement rank magus title": "the Magus",
    "achievement rank archmagus name": "Archmagus",
    "achievement rank archmagus desc": "Passed the last exam of the Mages' guild, against the construct its founders never dared to wake",
    "achievement rank archmagus title": "the Archmagus",
    "achievement champion of the tribe name": "Champion of the tribe",
    "achievement champion of the tribe desc": "Won the chief's trial and became the champion of the swampland tribe",
    "achievement champion of the tribe title": "the Champion",
    "achievement horned elder name": "Horned elder",
    "achievement horned elder desc": "Defeated the horned elder of the alpine meadow, the guardian of class C",
    "achievement horned elder title": "the Swift",
    "achievement lake matriarch name": "Lake matriarch",
    "achievement lake matriarch desc": "Defeated the lake matriarch, the guardian of class B",
    "achievement lake matriarch title": "the Lakebane",
    "achievement starfall colossus name": "Starfall colossus",
    "achievement starfall colossus desc": "Defeated the starfall colossus at the heart of the crater, the guardian of class A",
    "achievement starfall colossus title": "the Starbreaker",
    "achievement first weaver name": "The first weaver",
    "achievement first weaver desc": "Defeated the first weaver in the depths of the Hollow of ages, the guardian of class S",
    "achievement first weaver title": "the Timeless",
    "contract client town council": "Town council",
    "board guild": "The guild's contract board",
    "board mages": "The mages' notice board",
    "board old craftsman": "The old craftsman's commissions",
    "board swampland tanner": "The tanner's commissions",
    "board town smith": "The smith's commissions",
    "board town alchemist": "The alchemist's commissions",
    "memory falling star name": "The falling star",
    "memory falling star desc": "On the night of the third day, a star falls just outside the village.",
    "memory merchant caravan name": "The merchant caravan",
    "memory merchant caravan desc": "On the sixth day, a merchant caravan stops in the village until the evening, with gear from the town.",
    "memory wolf raid name": "The wolf raid",
    "memory wolf raid desc": "On the night of the eighth day, wolves come down from the forest and attack the village.",
    "memory ravaged village name": "The ravaged village",
    "memory ravaged village desc": "If nobody stops the wolves, the village spends the next three days mending what they tore apart, and its market stays closed.",
    "memory village feast name": "The village feast",
    "memory village feast desc": "If the wolves are driven off, the village celebrates the next evening.",
    "memory slums fever name": "The fever in the slums",
    "memory slums fever desc": "On the twelfth day, a fever breaks out in the slums. The old woman there needs ten remedies to stop it.",
    "memory grateful slums name": "The grateful slums",
    "memory grateful slums desc": "If the fever is contained, the old woman sells remedies at cost for a week.",
    "memory quarantine name": "The quarantine",
    "memory quarantine desc": "If nobody stops the fever, the guards close the slums for two days.",
    "memory summer fair name": "The summer fair",
    "memory summer fair desc": "On the fifteenth day, from 10:00 to 22:00, a fair fills the town square: a merchant of rare goods, and contests of strength, speed and wits.",
    "memory river flood name": "The river flood",
    "memory river flood desc": "On the twentieth day, the river floods the village. The millers fear for the bank by their mill.",
    "memory ruined mill name": "The ruined mill",
    "memory ruined mill desc": "If the riverbank isn't reinforced, the flood ruins the mill and the fields for five days.",
    "memory first weaver name": "The first weaver",
    "memory first weaver desc": "You fought the first weaver in the depths of the Hollow of ages. You remember how it tore its own web to fight on, unbound, with its brood at its side.",
    "memory undercroft landings name": "Undercroft landings",
    "memory undercroft landings desc": "You reached a landing of the Undercroft, where delvers of old made camp. You remember their ropes, and the way down: in a later life, you can start ten floors above the deepest you went.",
    "memory market rushes name": "Market rushes",
    "memory market rushes desc": "You read in the Atlas of markets which goods each market craves, week after week. The weeks come back with every life, and so do their rushes.",
    "bestiary first weaver note": "You remember this fight: once beaten, the first weaver tears its own web and fights on, unbound, faster and stronger, with two aeon weavers at its side. Leaving between the two halves of the fight gives it time to spin its web again.",
    "bestiary crop beetle field note": "Crawls in the grain of the infested field from spring to autumn, and digs in for the winter",
    "bestiary viper field note": "Basks in the forest in summer only; the rest of the year it sleeps under the stones",
    "bestiary hornet swarm field note": "Their nests hang in the deep forest in summer; the swarms die off with the first frost",
    "bestiary barghest field note": "Prowls the deep forest on moonless nights, and comes to the village edge when the wolves do. Rarely seen, more rarely survived",
    "bestiary unicorn field note": "Comes down to the gentle mountain slope only on full moon nights, and only for a few hours. Few have seen one, fewer have caught one",
    "bestiary wolpertinger field note": "Shows itself in the forest clearing at dusk, between six and nine in the evening, and very rarely even then",
    "bestiary leucrota far note": "Hunts the canyon ledges at night, calling out in the voices of the people it has eaten",
    "bestiary kelpie far note": "Rises from the river by the riverbank shore in the rain, or at night, rarely otherwise",
    "bestiary lake serpent far note": "Comes up to the water's edge to hunt the frogs, but only in the rain",
    "bestiary star wisp far note": "Rises from the crater floor at night, in pairs, and fades with the dawn",
    "bestiary miasma wraith far note": "Gathers out of the miasma meadow's fumes after nightfall, and is gone by morning",
    "bestiary boneyard revenant far note": "Gets up among the giants' bones at night. By day, it is only bones",
    "bestiary horned elder hunter note": "It never flees and strikes more than twice for each of your blows, but its hide is thin and it has little health for a guardian. Dodge what you can and hit hard: the longer the fight, the more its speed tells.",
    "bestiary lake matriarch hunter note": "One bite in four leaves a wound that keeps bleeding, and it isn't a poison, so antidotes do nothing. It's slow, with a thick hide and a lot of health: bring healing, and a weapon that gets through armour.",
    "bestiary starfall colossus hunter note": "Its star-metal shell turns weak blows aside. Hitting it sometimes drives splinters into your hands, which bleed and make you clumsier: a few strong blows cost less than many weak ones.",
    "bestiary first weaver hunter note": "One bite in five paralyses. Nobody who fought it came back saying it was over when it fell: keep something in reserve, and a cure for poison.",
    "bestiary first weaver unbound hunter note": "Free of its web, it hits harder and faster, but it has less health and a thinner guard than before. Finish it quickly.",

    "world event falling star name": "Falling star",
    "world event falling star desc": "A star falls just outside the village. Whoever is there when it lands can pick up a shard of it.",
    "world event falling star notice": "A streak of light crosses the night sky and falls somewhere near the village.",
    "world event falling star witness": "The star lands in a field just outside the village. Among the smoking embers, a small shard still glows.",
    "world event merchant caravan name": "Merchant caravan",
    "world event merchant caravan desc": "A merchant caravan stops in the village for the day, with gear that is otherwise only sold in town.",
    "world event merchant caravan notice": "A merchant caravan rolls into the village square.",
    "world event merchant caravan witness": "The merchants set up their stalls: steel weapons and armour, straight from the town.",
    "world event wolf raid name": "Wolf raid",
    "world event wolf raid desc": "Wolves come down from the forest and attack the village. Someone has to hold them back at the outskirts.",
    "world event wolf raid notice": "Howls rise all around the village, closer and closer. Wolves are coming out of the forest!",
    "world event wolf raid witness": "Villagers run for their homes and bar the doors, while the wolves gather at the edge of the village. Someone has to defend the outskirts.",
    "world event wolf raid outcome repelled": "the wolves were driven off",
    "world event wolf raid outcome repelled text": "The last wolves flee back into the forest. The village is safe, thanks to you.",
    "world event wolf raid outcome ravaged": "the village was ravaged",
    "world event wolf raid outcome ravaged text": "The howls fade away before dawn. The wolves had the village to themselves for the whole night.",
    "world event ravaged village name": "Ravaged village",
    "world event ravaged village desc": "After the wolf raid, the village mends its fences and counts its losses. The market stays closed.",
    "world event ravaged village notice": "Torn fences, empty pens and bloody tracks everywhere: the wolves came to the village during the night.",
    "world event ravaged village witness": "The villagers tell you about the wolves that came on the night of the eighth day. The market is closed until things are back in order.",
    "world event village feast name": "Village feast",
    "world event village feast desc": "The village celebrates the night the wolves were driven off.",
    "world event village feast notice": "Music and the smell of roasted meat fill the village square.",
    "world event village feast witness": "The villagers drag you to the feast and fill your hands with food. Everyone wants to hear how you held the wolves back.",
    "world event slums fever name": "Fever in the slums",
    "world event slums fever desc": "A fever spreads through the slums. Remedies brought to the old woman there could stop it.",
    "world event slums fever notice": "Coughing comes from every house in the slums, and people are lying in the street.",
    "world event slums fever witness": "The old woman of the slums goes from door to door with what little herbs she has. She would need real remedies.",
    "world event slums fever outcome contained": "the fever was contained",
    "world event slums fever outcome contained text": "The coughing in the slums dies down. The remedies did their work, and the fever didn't spread any further.",
    "world event slums fever outcome spread": "the fever spread",
    "world event slums fever outcome spread text": "The fever spreads through the whole slums. Rumors say the town guard will close them off.",
    "world event grateful slums name": "Grateful slums",
    "world event grateful slums desc": "After the fever, the old woman of the slums sells remedies at cost.",
    "world event grateful slums notice": "People in the slums nod at you as you pass. Word of the remedies has spread.",
    "world event grateful slums witness": "The old woman waves you over: for a week, she sells her remedies at cost to anyone, and to you first.",
    "world event quarantine name": "Quarantine",
    "world event quarantine desc": "The town guard has closed the slums. Nobody gets in until the fever is gone.",
    "world event quarantine notice": "Guards block the road to the slums. Nobody is allowed in.",
    "world event quarantine witness": "The guards tell you that the fever broke out in the slums three days ago. The slums stay closed for two days.",
    "world event summer fair name": "Summer fair",
    "world event summer fair desc": "Stalls, music and contests fill the town square for a day.",
    "world event summer fair notice": "Music and the smell of sweets come from the town square. The summer fair has begun!",
    "world event summer fair witness": "Stalls line the square: a merchant of rare goods, an arm wrestling barrel, a race around the walls and a riddle stage.",
    "world event river flood name": "River flood",
    "world event river flood desc": "After days of rising, the river floods the village. A reinforced bank by the mill would hold it back.",
    "world event river flood notice": "The river has burst its banks and brown water is pouring towards the village!",
    "world event river flood witness": "The water rises around the mill. Everyone is carrying sacks and animals to higher ground.",
    "world event river flood outcome held": "the riverbank held",
    "world event river flood outcome held text": "The river falls back into its bed. The bank you reinforced held, and the mill and the fields are safe.",
    "world event river flood outcome flooded": "the mill was flooded",
    "world event river flood outcome flooded text": "The river falls back, leaving mud everywhere. The mill and the fields were under water for two days.",
    "world event ruined mill name": "Ruined mill",
    "world event ruined mill desc": "After the flood, the mill can't grind and the fields are under mud.",
    "world event ruined mill notice": "Mud covers the fields, and silt has buried the millstones and the mill's cellar.",
    "world event ruined mill witness": "The villagers tell you that the river flooded two days ago. Nobody can work the fields or grind flour until the mud is cleared.",
    "world event fate changed": "Fate has changed: this time, {%param(event)%} ended differently ({%param(outcome)%}).",
    "achievement revenant name": "Revenant",
    "achievement revenant desc": "Turned back by the hourglass for the first time, and woke up remembering",
    "achievement revenant title": "the Revenant",
    "achievement twice-born name": "Twice-born",
    "achievement twice-born desc": "Died, and the hourglass refused to let you go",
    "achievement twice-born title": "the Twice-born",
    "achievement wheel of lives name": "Wheel of lives",
    "achievement wheel of lives desc": "Lived through 10 loops",
    "achievement wheel of lives title": "of the Turning Wheel",
    "achievement unscathed name": "Unscathed",
    "achievement unscathed desc": "Turned the hourglass after a life of fighting, without a single wound",
    "achievement unscathed title": "the Unscathed",
    "achievement unbroken glass name": "Unbroken glass",
    "achievement unbroken glass desc": "Turned the hourglass after a life of fighting with a soul of glass",
    "achievement unbroken glass title": "the Unbroken",
    "achievement challenger name": "Challenger",
    "achievement challenger desc": "Mastered a loop challenge with a soul of class C or higher",
    "achievement challenger title": "the Challenger",
    "achievement ascended soul name": "Ascended soul",
    "achievement ascended soul desc": "Your soul reached class S",
    "achievement ascended soul title": "the Ascended",
    "achievement foretold name": "Foretold",
    "achievement foretold desc": "Fulfilled every omen of a life",
    "achievement foretold title": "the Foretold",
    "achievement fate-changer name": "Fate-changer",
    "achievement fate-changer desc": "Made an event end otherwise than in a past life",
    "achievement fate-changer title": "the Fate-changer",
    "achievement cartographer name": "Cartographer",
    "achievement cartographer desc": "Charted fifteen secrets of the world, in any of your lives",
    "achievement cartographer title": "the Cartographer",
    "achievement seasoned traveller name": "Seasoned traveller",
    "achievement seasoned traveller desc": "Took ten passages on barges, wagons and ships, in any of your lives",
    "achievement seasoned traveller title": "the Seasoned Traveller",
    "achievement stonewalker name": "Stonewalker",
    "achievement stonewalker desc": "Attuned to every waystone of the world at once",
    "achievement stonewalker title": "the Stonewalker",
    "achievement avenger name": "Avenger",
    "achievement avenger desc": "Killed the monster that killed you in a past life",
    "achievement avenger title": "the Avenger",
    "achievement resonant soul name": "Resonant soul",
    "achievement resonant soul desc": "Resonated with past lives of three different callings",
    "achievement resonant soul title": "of Many Lives",
    "achievement delver name": "Delver",
    "achievement delver desc": "Cleared the 25th floor of the Undercroft, in any of your lives",
    "achievement delver title": "the Delver",
    "achievement deep delver name": "Deep delver",
    "achievement deep delver desc": "Cleared the 50th floor of the Undercroft, in any of your lives",
    "achievement deep delver title": "the Deep Delver",
    "achievement abyss walker name": "Abyss walker",
    "achievement abyss walker desc": "Cleared the 75th floor of the Undercroft, in any of your lives",
    "achievement abyss walker title": "who Walks the Abyss",
    "achievement heart of the undercroft name": "Heart of the Undercroft",
    "achievement heart of the undercroft desc": "Cleared the hundredth and last floor of the Undercroft, in any of your lives",
    "achievement heart of the undercroft title": "of the Hundred Floors",
    "achievement naturalist name": "Naturalist",
    "achievement naturalist desc": "Slew every kind of creature of classes F to D, in any of your lives",
    "achievement naturalist title": "the Naturalist",
    "achievement monster hunter name": "Monster hunter",
    "achievement monster hunter desc": "Slew every kind of creature of classes C to A, in any of your lives",
    "achievement monster hunter title": "the Monster Hunter",
    "achievement slayer of ages name": "Slayer of ages",
    "achievement slayer of ages desc": "Slew every kind of creature of class S, in any of your lives",
    "achievement slayer of ages title": "Slayer of Ages",
    "achievement bestiarist name": "Bestiarist",
    "achievement bestiarist desc": "Studied fifty kinds of creatures (fifty kills of each)",
    "achievement bestiarist title": "the Bestiarist",
    "achievement pride of the village name": "Pride of the village",
    "achievement pride of the village desc": "Became honoured in the village",
    "achievement pride of the village title": "Pride of the Village",
    "achievement hero of the village name": "Hero of the village",
    "achievement hero of the village desc": "Became the hero of the village",
    "achievement hero of the village title": "Hero of the Village",
    "achievement friend of the tribe name": "Friend of the tribe",
    "achievement friend of the tribe desc": "Earned the respect of the Swampland tribe",
    "achievement friend of the tribe title": "Friend of the Tribe",

    "soul upgrade sharpened soul name": "Sharpened soul",
    "soul upgrade sharpened soul desc": "Whatever you learn sinks in a little deeper",
    "soul upgrade hardened body name": "Hardened body",
    "soul upgrade hardened body desc": "Each death leaves your body a bit tougher than it found it",
    "soul upgrade soul harvest name": "Soul harvest",
    "soul upgrade soul harvest desc": "The hourglass draws more out of every soul it catches",
    "soul upgrade soulbound purse name": "Soulbound purse",
    "soul upgrade soulbound purse desc": "A few coins, tied to you with a thread of sand, follow you back through the hourglass",
    "soul upgrade soulbound deeds name": "Soulbound deeds",
    "soul upgrade soulbound deeds desc": "The homes you bought are still yours when you wake up, even if you have to find your way back to them",
    "soul upgrade soulbound chest name": "Soulbound chest",
    "soul upgrade soulbound chest desc": "Whatever lies in your personal chest is still there when you wake up",
    "soul upgrade soulbound gear name": "Soulbound gear",
    "soul upgrade soulbound gear desc": "The weapon in your hand and the clothes on your back wake up with you",
    "soul upgrade soulbound pocket name": "Soulbound pocket",
    "soul upgrade soulbound pocket desc": "A few of your favourite things (marked with a star) are still in your pockets when you wake up. Unique items can't be kept",
    "soul upgrade soul imprint name": "Soul imprint",
    "soul upgrade soul imprint desc": "Whatever your soul clings to hard enough, the hourglass can't take from you",
    "soul upgrade soul echo name": "Soul echo",
    "soul upgrade soul echo desc": "Your body remembers some of the strength it once had",
    "soul upgrade attuned soul name": "Attuned soul",
    "soul upgrade attuned soul desc": "The hum of the waystones stays in you, and they still know you when the world has forgotten you",
    "soul upgrade remembered paths name": "Remembered paths",
    "soul upgrade remembered paths desc": "The places you found stay open to you, though the world has forgotten that you ever went there. Homes and story fights are not included",
    "soul upgrade enduring soul name": "Enduring soul",
    "soul upgrade enduring soul desc": "Your soul clings a little longer to a broken body",
    "soul upgrade notched hourglass name": "Notched hourglass",
    "soul upgrade notched hourglass desc": "Each notch you carve in the glass holds one more moment to come back to. In the limbo, you choose where to wake up",
    "soul upgrade strength name": "Strength",
    "soul upgrade strength desc": "Every life you lived adds a little weight to your blows",
    "soul upgrade agility name": "Agility",
    "soul upgrade agility desc": "Your body moves out of the way before you know why",
    "soul upgrade dexterity name": "Dexterity",
    "soul upgrade dexterity desc": "Your hands remember what they did a thousand times",
    "soul upgrade intuition name": "Intuition",
    "soul upgrade intuition desc": "You have seen this before, and you know where it goes",
    "soul upgrade max_health name": "Vitality",
    "soul upgrade max_health desc": "Your soul holds a battered body together a little longer",
    "soul upgrade max_stamina name": "Stamina",
    "soul upgrade max_stamina desc": "The weariness of past lives no longer weighs on this one",
    "soul upgrade defense name": "Guard",
    "soul upgrade defense desc": "Old scars on your soul harden the skin of the new body",
    "soul upgrade magic name": "Magic",
    "soul upgrade magic desc": "The spells of past lives still echo in your soul, and the mana answers them more readily",
    "soul upgrade max_mana name": "Reservoir",
    "soul upgrade max_mana desc": "Your soul has learned to hold more mana than any one body could",

    "loop challenge unarmoured name": "Unarmoured",
    "loop challenge unarmoured desc": "No armour, no clothes and no shield: the head, torso, arms, legs, feet, cape and off-hand slots stay empty",
    "loop challenge bare-handed name": "Bare-handed",
    "loop challenge bare-handed desc": "No weapon: you fight with your fists",
    "loop challenge sleepless name": "Sleepless",
    "loop challenge sleepless desc": "You can't sleep: wounds don't heal and no anchor can be set",
    "loop challenge ascetic name": "Ascetic",
    "loop challenge ascetic desc": "Merchants won't deal with you: no buying, no selling",
    "loop challenge crushing pressure name": "Crushing pressure",
    "loop challenge crushing pressure desc": "Every monster of your soul's class or above presses on your soul one class harder, and even weaker classes are no longer spared",
    "loop challenge glass soul name": "Glass soul",
    "loop challenge glass soul desc": "Any defeat in combat is death",

    "omen hunt name": "Omen of the hunt",
    "omen hunt desc": "Slay {%param(0)%} monsters of class {%param(1)%} or higher",
    "omen prey name": "Omen of the prey",
    "omen prey desc": "Slay {%param(0)%} × {%param(1)%}",
    "omen conquest name": "Omen of conquest",
    "omen conquest desc": "Clear {%param(0)%} combat zones of class {%param(1)%} or higher (story fights don't count)",
    "omen forge name": "Omen of the forge",
    "omen forge desc": "Craft {%param(0)%} items",
    "omen gatherer name": "Omen of the gatherer",
    "omen gatherer desc": "Gather {%param(0)%} materials",
    "omen growth name": "Omen of growth",
    "omen growth desc": "Reach character level {%param(0)%}",
    "omen unbroken name": "Omen of the unbroken",
    "omen unbroken desc": "End this life by turning the hourglass, after at least {%param(0)%} kills, without taking a single wound",
    "omen return name": "Omen of return",
    "omen return desc": "Take back the souls that linger in {%param(0)%}",
    "omen defiance name": "Omen of defiance",
    "omen defiance desc": "Slay {%param(0)%} monsters that press on your soul",
    "omen contractor name": "Omen of the contractor",
    "omen contractor desc": "Hand in {%param(0)%} contracts or commissions",
    "omen arcana name": "Omen of the arcane",
    "omen arcana desc": "Cast {%param(0)%} spells",
    "omen wayfarer name": "Omen of the wayfarer",
    "omen wayfarer desc": "Discover {%param(0)%} secrets by exploring",
    "omen first sight name": "Omen of first sight",
    "omen first sight desc": "Slay {%param(0)%} kinds of creatures never slain in any of your lives",
    "omen vengeance name": "Omen of vengeance",
    "omen vengeance desc": "Avenge yourself: kill a {%param(0)%}, your nemesis",
    "spell spark name": "Spark",
    "spell spark desc": "A snapping bolt of raw mana that strikes the last enemy standing. Cast on its own in a fight, from the spell slots.",
    "spell mend name": "Mend",
    "spell mend desc": "Closes cuts and soothes bruises. In a fight, it's cast once your health falls low; outside of one, whenever you like.",
    "spell ward name": "Ward",
    "spell ward desc": "Wraps you in a thin shell of mana that hardens your defense and turns away hostile magic. In a fight, it's cast while it isn't up.",
    "spell warmth name": "Warmth",
    "spell warmth desc": "A small fire inside your chest that keeps the cold at bay.",
    "spell light name": "Light",
    "spell light desc": "A pale floating light that helps you see in the dark, and work a little faster there.",
    "spell deep sight name": "Deep sight",
    "spell deep sight desc": "Lets the rock show you its seams: mining and digging in the dark take less time.",
    "spell forge heart name": "Forge heart",
    "spell forge heart desc": "Banks a coal of your own fire in the forge: smithing and smelting stations work as one tier higher.",
    "spell verdant touch name": "Verdant touch",
    "spell verdant touch desc": "Green things lean towards your hands: your gardens grow faster, and herbs come more readily.",
    "spell quickened hands name": "Quickened hands",
    "spell quickened hands desc": "Stretches each moment of work a little: all gathering takes less time.",
    "spell clarity name": "Clarity",
    "spell clarity desc": "Clears the mind, so that reading and meditation bear more fruit.",
    "spell frost lance name": "Frost lance",
    "spell frost lance desc": "A shard of ice hurled at the last enemy standing. It bites harder when the air is already freezing.",
    "spell chain lightning name": "Chain lightning",
    "spell chain lightning desc": "A bolt that jumps from one enemy to the next, up to three of them. Rain helps it along.",
    "spell firestorm name": "Firestorm",
    "spell firestorm desc": "A wall of flame that sweeps over every enemy at once. Rain smothers part of it.",
    "spell starfall name": "Starfall",
    "spell starfall desc": "You remember the falling star, and call a sliver of it down on a single enemy.",
    "spell starfall required": "Needs the memory of a falling star, seen with your own eyes",
    "spell purge name": "Purge",
    "spell purge desc": "Burns poison and other harmful effects out of your body. In a fight, it's cast while one of them is on you.",
    "spell renewal name": "Renewal",
    "spell renewal desc": "A slow warmth that heals a little of your health every minute, for a while.",
    "spell close wound name": "Close wound",
    "spell close wound desc": "Pours all your mana into one of your wounds and closes it, as a full night's sleep would. Once a day at most.",
    "spell close wound required": "Needs Mending 40 to cast",
    "spell bulwark name": "Bulwark",
    "spell bulwark desc": "Guides your shield to meet the blows: more and stronger blocks, if you carry a shield. In a fight, it's cast while it isn't up.",
    "spell aegis name": "Aegis",
    "spell aegis desc": "A heavy dome of force that hardens your defense and your resistance to magic, on top of a ward. In a fight, it's cast while it isn't up.",
    "spell modifier frost": "×1.25 at 0 °C or below",
    "spell modifier rain": "×1.25 in rain",
    "spell modifier rain weak": "×0.75 in rain",
    "spell stillness name": "Stillness",
    "spell stillness desc": "Thickens the moment around the last enemy standing, so that its next blows come slower. Cast on its own in a fight, from the spell slots.",
    "spell echo name": "Echo",
    "spell echo desc": "Each of your next few attacks lands twice: once now, once a heartbeat later, as if time repeated itself.",
    "spell borrowed moment name": "Borrowed moment",
    "spell borrowed moment desc": "Takes a little time from later and spends it now: you strike faster for a while.",
    "spell unravel name": "Unravel",
    "spell unravel desc": "Pulls apart the thread of an enemy's moment, as the first weaver did, and no ward or hide stops it.",
    "spell chronomancy required": "Only a soul that has turned back time can bend it",
    "spell unravel required": "Needs the memory of the first weaver, and a soul that has turned back time",
    "spell effect slowed": "Slowed",
    "spell effect echo": "Echo",
    "spell flame brand name": "Flame brand",
    "spell flame brand desc": "Sets your weapon alight: each blow that lands takes a little mana and adds a hit of fire, which also stops a creature's regeneration for a while. Not with a wand or a staff, whose blows are magic already.",
    "spell frost brand name": "Frost brand",
    "spell frost brand desc": "Covers your weapon in rime: each blow that lands takes a little mana and adds a hit of frost. Not with a wand or a staff, whose blows are magic already.",
    "spell storm brand name": "Storm brand",
    "spell storm brand desc": "Makes sparks crawl over your weapon: each blow that lands takes a little mana and adds a hit of lightning. Not with a wand or a staff, whose blows are magic already.",
}

//the Kingsway (docs/world.md, W5; data/regions/kingsway.js)
const kingsway = {
    "region kingsway name": "The Kingsway",
    "region kingsway desc": "The old royal road from the town to Brinemouth: a toll bridge, an inn at the crossroads, a fort of road wardens, and robbers, barrows and fords on either side.",

    "crossroads innkeeper description": "A broad woman with flour on her sleeves and a voice that carries over the whole common room. She knows everyone who has passed through in the last twenty years, and most of their secrets.",
    "crossroads innkeeper hello": "Busy place you have here.",
    "crossroads innkeeper hello answ": "Busiest on the Kingsway, and the only one with a roof between the town and the sea. *[She wipes her hands on her apron]* A bed's forty copper for three nights, meals are extra, and fights go outside. What else do you need?",
    "crossroads innkeeper road": "Is the road safe?",
    "crossroads innkeeper road answ": "By day, mostly. But there's a copse of hazel a short walk east, right by the road, and the highwaymen have made it their home. They stop coaches, they rob carters, and the wardens up at the fort can't be everywhere. If you can swing that thing on your belt, you'd do us all a favour.",
    "crossroads innkeeper raiders": "Is it only the highwaymen?",
    "crossroads innkeeper raiders answ": "*[She lowers her voice]* Carters say there's a band of raiders in the hills, worse than any highwayman, and that the men in the copse are their eyes on the road. If the raiders ever come down, they'll know exactly where to strike. I'd sleep better with that copse empty.",
    "crossroads innkeeper ford": "Where does the other road go?",
    "crossroads innkeeper ford answ": "That's the drovers' road, down to the Reedmere ford. The drovers stopped using it since the pike got so big they started taking calves. Good fishing, though, if you can thin them out first.",
    "crossroads innkeeper rumours": "Heard anything interesting lately?",
    "crossroads innkeeper rumours answ": "Every day! Brinemouth, at the end of the road, where the river meets the sea: ships from everywhere, a fish market that you can smell from a league away, and an old town half under water since the great storm. Sailors say there are islands out past the lighthouse, too, that you can only reach at the right tide.",
    "crossroads innkeeper held": "I heard the raiders came down?",
    "crossroads innkeeper held answ": "They did, and found nobody to tell them where to strike. The wardens drove them back up into the hills before they could burn a single roof. *[She puts a plate in front of you]* Eat. It's on the house, for as long as I remember who cleared that copse.",

    "toll keeper description": "A thin man with ink-stained fingers and a ledger under his arm. He looks at every traveller as if he already knows how much they're carrying.",
    "toll keeper hello": "Why is there a toll?",
    "toll keeper hello answ": "Because bridges don't mend themselves, and the king who built this one has been dead a few hundred years. Fifty copper a crossing, either way. *[He taps his ledger]* Unless the town council knows you well enough to vouch for you: then you cross for free. I keep a list.",
    "toll keeper quarry": "What's upstream?",
    "toll keeper quarry answ": "The old quarry, where they cut the stone for this bridge. Good iron in the rock too, and seams of coal. Nobody works it since the lizards moved in: grey brutes as long as a cart, that look like the stone until they bite. Clear them out and the face is yours to work.",

    "road warden description": "A grizzled woman in a warden's green cloak, with a crossbow on the table next to her and a map of the road pinned on the wall behind her.",
    "road warden hello": "Are you in charge here?",
    "road warden hello answ": "Of twelve wardens, a leaking fort and forty leagues of road, yes. *[She looks you over]* You look like you can handle yourself. That's always welcome on the Kingsway.",
    "road warden bounties": "Do you need help?",
    "road warden bounties answ": "Always. I post bounties on the board by the gate every week: robbers, lizards, the dead of the barrows, whatever troubles the road. Do the job, bring proof, and I pay. The town pays me to keep the road safe, and I'd rather pay you than bury carters.",
    "road warden barrows": "What are those mounds behind the fort?",
    "road warden barrows answ": "The Barrowfield. Old graves, older than the road. Most nights they're quiet. Some nights the dead climb out and walk, and the shades rise over the cairns. My wardens won't go out there after dark, and I don't blame them.",
    "road warden captain": "Who leads the highwaymen?",
    "road warden captain answ": "A man in a red coat that calls himself the captain. He never shows himself while his men can do the work, but he's in that copse somewhere. Beat his men often enough and he'll come out himself: he's too proud not to.",
    "road warden captain remember": "I know where the captain hides.",
    "road warden captain remember answ": "*[She raises an eyebrow as you describe the hollow oak, the path behind the thorns, the red coat]* You've never been in that copse, and yet you know it better than my wardens. I won't ask how. Go, and take him down before his men warn him.",
    "road warden old map": "I found this old map in your store room.",
    "road warden old map answ": "*[She spreads it on the table, and her eyes go wide]* The first wardens' map! Look, the old waystones along the road, the ones nobody could find. Here, take this: a shard of one of them, which my wardens dug up and nobody could make sense of. You'll make better use of it than me.",

    "board warden": "The road warden's bounties",
    "board guild kingsway": "The guild's notices at the fort",

    "memory charted kingsway name": "The Kingsway charted",
    "memory charted kingsway desc": "You know every secret of the Kingsway: in a later life, arriving at one of its places finds them there at once.",
    "memory raiders on the road name": "Raiders on the road",
    "memory raiders on the road desc": "Raiders came down on the Kingsway on the 10th of May, at dusk. The highwaymen of the copse were their eyes on the road.",
    "memory highwayman captain name": "The highwayman captain",
    "memory highwayman captain desc": "You beat the captain of the Kingsway's highwaymen. In a later life, you know where he hides, and the road warden can take you to him at once.",

    "world event raiders on the road name": "Raiders on the road",
    "world event raiders on the road desc": "Raiders come down from the hills onto the Kingsway, guided by the highwaymen of the copse.",
    "world event raiders on the road notice": "Smoke rises over the hills along the Kingsway. Raiders are coming down on the road!",
    "world event raiders on the road witness": "Carters whip their horses into the inn's yard, shouting about raiders on the road. The wardens ride out from the fort.",
    "world event raiders on the road outcome held": "the road held",
    "world event raiders on the road outcome held text": "With nobody left in the copse to guide them, the raiders blunder into the wardens and flee back to the hills. The road held.",
    "world event raiders on the road outcome burned": "the road burned",
    "world event raiders on the road outcome burned text": "Guided by the highwaymen, the raiders burn a farmstead by the road and camp in its ashes. The Kingsway is less safe than ever, and whatever stood piled by the road is gone with them.",

    "achievement roadwise name": "Roadwise",
    "achievement roadwise desc": "Charted every secret of the Kingsway",
    "achievement roadwise title": "the Roadwise",
    "achievement captains end name": "Captain's end",
    "achievement captains end desc": "Beat the highwayman captain of the Kingsway",
    "achievement captains end title": "Bane of Highwaymen",
    "achievement warden of the kingsway name": "Warden of the Kingsway",
    "achievement warden of the kingsway desc": "Reached the highest reputation on the Kingsway",
    "achievement warden of the kingsway title": "Warden of the Kingsway",
}

//Brinemouth (docs/world.md, W5; data/regions/brinemouth.js)
const brinemouth = {
    "region brinemouth name": "Brinemouth",
    "region brinemouth desc": "The second city, a harbour where the river meets the sea: ships from everywhere, a fish market, an old town half under water since the great storm, and caves under the lighthouse that only the low tide uncovers.",

    "harbourmaster description": "A stout man in a blue coat with brass buttons, a speaking trumpet at his belt and a tide table pinned to every wall of his office.",
    "harbourmaster hello": "Is this your harbour?",
    "harbourmaster hello answ": "Mine to run, the council's to own, and the sea's to wreck whenever it likes. *[He shakes your hand]* Welcome to Brinemouth. Don't fall off the quays, and don't trust anyone who sells you a map of the caves.",
    "harbourmaster tides": "Why does everyone here talk about the tide?",
    "harbourmaster tides answ": "Because it runs the town! Twice a day the sea draws back from the rocks under the lighthouse, for four hours or so, and comes back in. Each day an hour later or near enough, on a table older than the harbour. At low tide you can walk to the rocks and into the caves. At high tide they're under ten feet of angry water, and so is anyone who stayed too long.",
    "harbourmaster sewers": "Any trouble in town?",
    "harbourmaster sewers answ": "The sewers. The tide floods them twice a day and leaves eels behind, and rats from every ship that ever docked here live down there. They've started biting the sewermen. There's an entrance in the old town, if you've the stomach for it.",
    "harbourmaster smugglers": "What's in the caves under the lighthouse?",
    "harbourmaster smugglers answ": "Smugglers. They row in at low tide, without lights, unload where my customs men can't follow, and row out before the sea comes back. I can't prove a thing. But if someone cleared them out, I wouldn't ask questions.",
    "harbourmaster brinejaw": "The gulls are gone from the rocks.",
    "harbourmaster brinejaw answ": "*[He goes pale]* Then Old Brinejaw is awake. The biggest conger that ever lived, older than the lighthouse. It lives in a cave at the foot of the rocks, and when the gulls go quiet, it comes out at low tide to hunt. Fishermen say it's taken a dozen boats. If you go, go at the lowest of the tide, and don't stay when it turns.",
    "harbourmaster brinejaw remember": "I know where Old Brinejaw lives.",
    "harbourmaster brinejaw remember answ": "*[He stares at you as you describe the sea cave, the scarred jaw, the harpoon barbs in its fangs]* Nobody has seen that beast in twenty years and come back to describe it. I don't know how you know. But if you mean to go, the next low tide is yours.",

    "fishmonger description": "A woman with arms like a docker's and a knife that never stops moving. Her stall has the best fish in Brinemouth, and she'll tell you so.",
    "fishmonger hello": "What's good today?",
    "fishmonger hello answ": "Everything, or it wouldn't be on my table. *[She slaps a mackerel down]* The boats bring in more than the town can eat, so fish is cheap here, love. Inland, they pay double. Bring me good fish and I'll pay you well for it, mind: my customers are fussy.",
    "fishmonger fish": "Any tips for a fisherman?",
    "fishmonger fish answ": "Fish the turn of the tide, when the water moves and the fish feed. Keep your line out of the weed. And never fish from the lighthouse rocks: you'll catch a gull, or something worse will catch you.",

    "shipwright description": "A wiry old man covered in sawdust and pitch, who looks at every piece of timber you carry as if he could build a ship from it.",
    "shipwright hello": "What are you building?",
    "shipwright hello answ": "A packet boat for the river, and a fishing smack for the Gullhaven run. Timber's dear on the coast, and sailcloth dearer. Bring me good wood or cloth and I'll pay more than anyone inland. *[He spits]* The coach leaves from my gate too, twice a week, for the town.",
    "shipwright boats": "Where do the boats go?",
    "shipwright boats answ": "The river packet goes up to the Riverbank twice a week, towed by horses along the bank, and drifts back down the next day. The big ships go to places I've never seen. One day, maybe, someone will build a ship that can reach the islands past the lighthouse. Not me. Not yet.",

    "tide priestess description": "A tall woman in robes the colour of the sea, with shells braided in her grey hair. Her voice is low and carries like the tide.",
    "tide priestess hello": "What is this temple?",
    "tide priestess hello answ": "The temple of the tides. We pray to the sea that feeds us and drowns us, and we keep the table of the tides, so the town knows when the sea will come and go. *[She bows]* All are welcome. The sea doesn't choose, and neither do we.",
    "tide priestess offerings": "Can I make an offering?",
    "tide priestess offerings answ": "At the tide altar, yes. The sea takes what it takes from us: give it fish from your nets, or a pearl it made, and it may bless you, by the moon that pulls it. Only one blessing at a time. The sea isn't greedy, and neither should you be.",
    "tide priestess drowned": "What happened to the lower town?",
    "tide priestess drowned answ": "The great storm, forty years ago. The sea stood up like a wall and the lower streets went under, with everyone who couldn't climb in time. They're still there. At night you can hear one of my sisters, drowned in the temple below, singing to the tide. If you go, let them rest.",

    "brinemouth guild clerk description": "A young clerk with ink on her nose and a stack of contracts taller than she is.",
    "brinemouth guild clerk hello": "Is this the guild?",
    "brinemouth guild clerk hello answ": "The Brinemouth branch, yes! Members of the guild can take the contracts on our board, the same as in the town: sewers, smugglers, gulls, and whatever the drowned quarter throws up this week. *[She pushes a stack of papers aside]* Not a member? The guild in the town will register you.",

    "sailors' rest keeper description": "A one-eyed old sailor with a parrot that only knows rude words, and a laugh you can hear from the quay.",
    "sailors' rest keeper hello": "Do you have a room?",
    "sailors' rest keeper hello answ": "Sixty copper for three nights, and the bed doesn't rock, which is more than most sailors are used to. *[The parrot says something unrepeatable]* Ignore him. He was a sailor too.",
    "sailors' rest keeper isles": "Where have you sailed?",
    "sailors' rest keeper isles answ": "Everywhere and nowhere. But I'll tell you this: past the lighthouse, out where the water turns from green to black, there are islands. Scattered all over the sea like crumbs. Some you can only reach at the right tide. Some, only once a year. I saw one once, in a fog. *[He taps his empty eye socket]* Cost me this.",
    "sailors' rest keeper regatta": "What's this I hear about a race?",
    "sailors' rest keeper regatta answ": "The regatta! Every year, in the middle of June: rowing, swimming, knots, and the whole town on the quays. The prizes are good, if you can beat the fishermen, which you can't.",

    "tide altar description": "A great shell of white stone, filled with seawater that rises and falls with the tide outside, though there's no channel to the sea.",
    "tide altar look": "Take a closer look",
    "tide altar look answ": "The water in the shell is cold and smells of the sea. As you watch, it rises a finger's breadth, slowly, like breathing. Carvings of fish and waves run around the rim, worn smooth by hands.",
    "tide altar wait": "Wait",
    "tide altar wait answ": "The sea's blessing is still with you. The water in the shell lies still.",
    "tide altar fish": "Offer three fish from your catch",
    "tide altar fish answ": "You lay the fish in the shell. The water rises over them, and when it falls, they're gone. You feel the pull of the moon on you, like on the tide.",
    "tide altar fish not": "You need three medium fish to offer",
    "tide altar pearl": "Offer a tide pearl",
    "tide altar pearl answ": "You drop the pearl into the shell. The water swirls, glows the colour of the sea at dusk, and the pearl is gone. The moon's pull fills you like a rising tide.",
    "tide altar pearl not": "You have no tide pearl to offer",

    "board guild brinemouth": "The guild's board in the old town",
    "board fishmonger": "The fishmonger's orders",

    "memory charted brinemouth name": "Brinemouth charted",
    "memory charted brinemouth desc": "You know every secret of Brinemouth: in a later life, arriving at one of its places finds them there at once.",
    "memory regatta name": "The regatta",
    "memory regatta desc": "The regatta of Brinemouth takes place on the 14th of June, from ten in the morning until eight in the evening, with three contests at the harbour.",
    "memory old brinejaw name": "Old Brinejaw",
    "memory old brinejaw desc": "You beat Old Brinejaw, the old conger of the lighthouse rocks. In a later life, you know where its cave is, and the harbourmaster can send you there at once.",
    "bestiary old brinejaw memory note": "You remember its cave, at the foot of the lighthouse rocks: in another life, you found it without waiting for the gulls to fall silent.",

    "world event regatta name": "The regatta",
    "world event regatta desc": "Brinemouth's yearly regatta: rowing, swimming and knot-tying contests at the harbour.",
    "world event regatta notice": "Flags go up all over the harbour of Brinemouth, and boats line up for the regatta!",
    "world event regatta witness": "The quays are packed with people, the boats are decked with flags, and the judges call for contestants.",

    "achievement tidewise name": "Tidewise",
    "achievement tidewise desc": "Charted every secret of Brinemouth",
    "achievement tidewise title": "the Tidewise",
    "achievement brinejaws bane name": "Brinejaw's bane",
    "achievement brinejaws bane desc": "Beat Old Brinejaw, the guardian of Brinemouth",
    "achievement brinejaws bane title": "Brinejaw's Bane",
    "achievement freedom of brinemouth name": "Freedom of Brinemouth",
    "achievement freedom of brinemouth desc": "Reached the highest reputation in Brinemouth",
    "achievement freedom of brinemouth title": "Freeman of Brinemouth",
}

//Gullhaven (docs/world.md, W6, data/regions/gullhaven.js): a fishing hamlet, and another cradle
const gullhaven = {
    "region gullhaven name": "Gullhaven",
    "region gullhaven desc": "A fishing hamlet at the end of the coast, a day past the salt pans: a dozen huts on a grey beach, crabs, gulls, a seal skerry, and wreckers in a cellar under the cliff. Some lives begin here.",

    "origin gullhaven name": "on the beach of Gullhaven",
    "origin gullhaven desc": "The very first day begins on the shingle of a fishing hamlet at the end of the coast, far from the village, where a net-mender finds you",
    "origin gullhaven wake": "You wake up on cold wet shingle, with the sea in your ears and the hourglass in your fist. A woman with a net over her shoulder is looking down at you",

    "memory gullhaven name": "Gullhaven",
    "memory gullhaven desc": "You remember a hamlet of tarred huts at the end of the coast, and the net-mender who lives there. If you wake up on the very first day again, it could be on its beach.",

    "achievement child of the tide name": "Child of the tide",
    "achievement child of the tide desc": "Began a life on the beach of Gullhaven",
    "achievement child of the tide title": "Child of the Tide",

    "net-mender description": "An old woman with hands as brown and knotted as her nets, who sits on an upturned boat and never stops knotting, even while she talks.",
    "net-mender washed up": "Where am I?",
    "net-mender washed up answ": "Gullhaven, love, at the end of the world. *[She doesn't stop knotting]* I found you at dawn on the shingle, half drowned, holding that little hourglass so tight I couldn't open your hand. No boat, no wreck, nothing. The sea brings things in, now and then. *[She looks at you, then at the hourglass]* I dreamt of you, you know. Here: a gutting knife, and the loft over my hut is yours. The crabs on the beach could use thinning, when you're on your feet.",
    "net-mender hello": "Good day. Is this Gullhaven?",
    "net-mender hello answ": "What's left of it. *[She looks you up and down without stopping her knotting]* Strangers don't come down the coast much. You've got a look about you, like someone the sea brought in. If you ever find yourself lost, love, it might bring you here again. *[She laughs]* Don't mind me. I'm old.",
    "net-mender hamlet": "What is there around Gullhaven?",
    "net-mender hamlet answ": "Sea in front, dunes behind, and the coast going north a day to the salt pans, then another to Brinemouth's lighthouse. The smack goes up to Brinemouth twice a week, if you've coin for it. The village you talk of in your sleep? Never heard of it. Inland, past Brinemouth and the Kingsway, I suppose. A long way.",
    "net-mender loft": "Could I sleep somewhere?",
    "net-mender loft answ": "The loft over my hut, for twenty copper, and you'll eat what I eat. It smells of tar. You'll get used to it.",
    "net-mender crabs": "Can I help with anything?",
    "net-mender crabs answ": "The crabs on the beach have got bold this year: they cut my nets on the shingle and pinch the children. And the fleas, ugh. Go and thin them out, and I'll find you something for your trouble.",
    "net-mender crabs done": "The beach is clear of crabs.",
    "net-mender crabs done answ": "*[She looks down the beach and nods]* So it is. Here: my old pole, and something to eat. You'll catch more with the pole than with your knife. North of the huts are the gull rocks, if you want more of the same, only with wings.",

    "old lookout description": "A one-legged old sailor in a sealskin coat, who spends his days on a bench at the top of the cliff with a spyglass and a pipe.",
    "old lookout hello": "What are you watching for?",
    "old lookout hello answ": "Ships in trouble. The coast eats them, and when it does, the hamlet rows out. *[He taps his wooden leg]* Can't climb down to the boats any more, so I watch. You've got two good legs: take a turn on the cliff, and the hamlet will pay you a few coppers for it.",
    "old lookout lights": "Do ships often wreck here?",
    "old lookout lights answ": "Too often, and not by accident. *[He lowers his voice]* Wreckers. They light false fires on stormy nights, and when a ship comes onto the rocks, they strip it before we can row out. They hide what they take in the old smokehouse cellar under the cliff, and they keep a lookout on the stairs. I'm too old. You're not.",
    "old lookout lights done": "The wreckers' cellar is empty.",
    "old lookout lights done answ": "*[He puts down his spyglass]* Is it now. Then the false lights won't burn this winter, and some sailor will see his children again. Here: the hamlet put this aside for whoever did it. And take my old boarding spear. I won't be boarding anything again.",

    "gullhaven fishwife description": "A broad, red-cheeked woman with a basket of fish on her hip and a laugh you can hear from the boats.",
    "gullhaven fishwife hello": "What do you sell?",
    "gullhaven fishwife hello answ": "Fish, love, what else? And bread when the smack brings it, and a few tools for those who'd rather catch their own. Prices are fair. Fairer than in Brinemouth, anyway.",
    "gullhaven fishwife seals": "Is the fishing good?",
    "gullhaven fishwife seals answ": "It would be, but for the bull seal on the skerry. Ugly old brute: he chases the fish out of the bay and charges our boats. At low tide you can walk to the skerry over the sandbar. If someone taught him some manners, I'd pay for it.",
    "gullhaven fishwife seals done": "The bull seal won't bother your boats any more.",
    "gullhaven fishwife seals done answ": "*[She laughs and slaps your back]* The fish are back in the bay already! Here, as promised, and some powder for your bruises. That brute must have given you plenty.",
}

//the Saltmarsh coast (docs/world.md, W6, data/regions/saltmarsh.js)
const saltmarsh = {
    "region saltmarsh name": "The Saltmarsh coast",
    "region saltmarsh desc": "A day of coast between Brinemouth's lighthouse and Gullhaven: salt pans behind a sea wall, cliffs of gulls and skuas, rock pools that the low tide uncovers, a cove of wrecks and the kelp beyond it.",

    "memory charted saltmarsh name": "The Saltmarsh coast charted",
    "memory charted saltmarsh desc": "You know every secret of the coast, from the salt pans to the kelp. When you come back, you'll find them at once.",
    "memory old shellback name": "The Old Shellback",
    "memory old shellback desc": "You beat the old crab of the kelp shallows. You remember where it sleeps, and the salt warden will believe you in any life.",

    "achievement salt in the blood name": "Salt in the blood",
    "achievement salt in the blood desc": "Charted every secret of the Saltmarsh coast",
    "achievement salt in the blood title": "Salt-blooded",
    "achievement shellbreaker name": "Shellbreaker",
    "achievement shellbreaker desc": "Beat the Old Shellback, the guardian of the Saltmarsh coast",
    "achievement shellbreaker title": "Shellbreaker",

    "salt warden description": "A thin, sunburnt man with a rake over his shoulder and salt in the creases of his face, who counts every sack that leaves the pans.",
    "salt warden hello": "What is this place?",
    "salt warden hello answ": "The Saltpans. Sea water in, sun and wind, and salt out. Brinemouth eats it, the town pays double for it, and the duty pays my wages. *[He hands you a rake]* If you want to work, rake a pan. You keep what you rake, and you pay the duty when you sell it. Everyone does. Nearly everyone.",
    "salt warden coast": "Where does the coast go?",
    "salt warden coast answ": "North, a day to the lighthouse of Brinemouth. South, a day to Gullhaven, a hamlet of fishermen at the end of everything. In between: the gull cliffs, the rock pools when the tide's out, and the wreck cove. Stay out of the cove.",
    "salt warden wreckers": "Why stay out of the wreck cove?",
    "salt warden wreckers answ": "Wreckers. They hang red lamps on the dunes on stormy nights, the ships think it's a harbour, and the rocks do the rest. Then they strip the wrecks, and the morays eat what's left. *[He spits]* The guild pays for every one of them taken off the coast. The cove's south, past the dunes.",
    "salt warden shellback": "Something is stirring in the kelp shallows.",
    "salt warden shellback answ": "*[He drops his rake]* Then the Old Shellback is awake. A crab as big as a boat, older than the pans. My grandfather saw it once, and never went into the water again. It sleeps under the kelp at the edge of the shallows, and when its larder is empty, it comes up to fill it.",
    "salt warden shellback remember": "I know where the Old Shellback sleeps.",
    "salt warden shellback remember answ": "*[He listens to you describe the barnacled shell, the legs like masts, the seal bones in the weed]* My grandfather told it just like that. Nobody else alive has seen it. If you mean to wake it, it's at the edge of the shallows, under the thickest kelp.",

    "bestiary old shellback memory note": "You remember its shell: the joints behind its legs are where it can be hurt",
}

//Stillpeak cloister (docs/world.md, W6, data/regions/stillpeak.js): a monastery above the Mountain path, and another cradle
const stillpeak = {
    "region stillpeak name": "Stillpeak",
    "region stillpeak desc": "A cloister of grey stone high above the Mountain path, above the clouds, where monks sit in the snow. Hares and goats on the slopes, wolves on the pass, and an ice cellar under it all. Some lives begin here.",

    "origin stillpeak name": "at the gate of Stillpeak",
    "origin stillpeak desc": "The very first day begins in the snow at the gate of a cloister high on the mountain, above the Mountain path, where the monks find you",
    "origin stillpeak wake": "You wake up in deep snow at the foot of a stone gate, numb with cold, the hourglass in your fist. A bell is ringing somewhere above you",

    "memory stillpeak name": "Stillpeak",
    "memory stillpeak desc": "You remember a cloister above the clouds, its abbot, and the way up from the Mountain path. If you wake up on the very first day again, it could be at its gate.",

    "achievement snowborn name": "Snowborn",
    "achievement snowborn desc": "Began a life in the snow at the gate of Stillpeak",
    "achievement snowborn title": "Snowborn",

    "abbot description": "A small, very old man in a grey robe, barefoot in the snow, whose eyes are calm in a way that makes you want to sit down.",
    "abbot snow": "Where am I?",
    "abbot snow answ": "At Stillpeak, child, and alive, which you nearly weren't. *[He wraps his own cloak around your shoulders]* The old bell rang by itself at dawn, and when brother cellarer opened the gate, there you were, holding that hourglass so tight your hand had frozen around it. *[He looks at it for a long moment]* The sand in it runs strangely. Rest in the guest cell for as long as you need. Take the spear by the gate: the wolves on the pass don't respect robes. And when you're ready, the hall of silence is open to you.",
    "abbot hello": "Greetings. What is this place?",
    "abbot hello answ": "Stillpeak, pilgrim. A cloister above the clouds, where we sit and listen. *[He smiles]* You climbed far to get here, or you remember the way better than you know. There's a cot in the guest cell for anyone who climbs this high. Stay as long as you need.",
    "abbot teachings": "What do you teach here?",
    "abbot teachings answ": "Stillness. *[He gestures at the monks sitting in the snow of the courtyard]* To sit in the hall of silence until your mind is a still pond, and to sit in the snow until the cold no longer owns you. It sounds simple. It takes a life. Some say several.",
    "abbot wolves": "Is the road down safe?",
    "abbot wolves answ": "Not this year. A pack follows the pilgrims over the pass, and they've grown bold enough to take the stragglers. The brothers are men of peace. You, I think, are not, or not yet. The pass is below the cloister, where the road crosses the saddle.",
    "abbot vigil": "The monks in the snow don't seem cold. How?",
    "abbot vigil answ": "*[His eyes sharpen]* Ah. You felt it. Those who sit the whole night through, in the courtyard, without moving, sometimes feel what moves under the cold. Mana, the mages of the town call it. Few have a mind quiet enough. If you keep the vigil and feel it, come to me: for an offering to the cloister, I can open what you felt.",
    "abbot awaken": "I kept the vigil. I felt it.",
    "abbot awaken answ": "*[He lays his hand on your forehead, and the warmth from the vigil rushes up to meet it]* There. It was always there; now it's awake. We don't teach fire here: only to mend, to ward, to keep warm, and to make light. The mages of the town would teach you more, and they'll know you for what you are.",
    "abbot mana": "I can feel mana. Can you teach me to control it?",
    "abbot mana answ": "Breathe out slowly, and let it go out with your breath, no faster. *[He makes you do it a hundred times]* Most waste half of what they draw. Now you'll waste less.",
    "abbot mind": "There was something in the ice cellar.",
    "abbot mind answ": "Brother Anselm. He went down to fetch the winter's meat, forty years ago, and the cold took him. Since then, it whispers to whoever goes down there. *[He closes his eyes]* You heard it, and you came back up. Sit with me: I'll teach you to close your mind to such voices, the way the brothers do.",

    "cellarer description": "A round, cheerful monk with frost in his beard and a ring of keys at his belt, who smells of bread and smoke.",
    "cellarer hello": "Do you need help with anything, brother?",
    "cellarer hello answ": "Always, always! The terraces need hands from spring to autumn, and I pay in coppers and soup. And if you need bread or a blanket, I can spare a little, for a fair price. *[He jingles his keys]*",
    "cellarer cellar": "The wolves on the pass are thinned out.",
    "cellarer cellar answ": "Bless you! Now I can bring the winter's grain up from the village. *[His smile fades]* But I'd need the ice cellar to put it in, and nobody goes down there any more. Beetles have got into the stores, and there's something in the bottom room. Would you? Here's the key.",
}

//other cradles (docs/world.md, W6, data/origins.js): the village, where a fresh game begins; the other origins are in their regions' sections
const origin_texts = {
    "origin village name": "in the village",
    "origin village desc": "Everything starts over from the very first day, in the village where you first woke up",
    "origin village wake": "You wake up in the village, with a lingering feeling that you have lived through this before",
}

//Duneveil (docs/world.md, W7, data/regions/duneveil.js): a desert two days south of the Town farms
const duneveil = {
    "region duneveil name": "Duneveil",
    "region duneveil desc": "A desert two days south of the Town farms: red dunes and black rocks, the oasis of Mirage well, flats of white sand fused into glass, and beyond them the Sandsea, where a city lies buried. Burning days, cold nights, no rain, and sandstorms.",

    "memory charted duneveil name": "Duneveil charted",
    "memory charted duneveil desc": "You know every secret of the desert, from the old cistern to the vault of the sun. When you come back, you'll find them at once.",
    "memory desert road name": "The desert road",
    "memory desert road desc": "You remember the well-keeper's map: the wells, the landmarks, the road over the sand. In any life, you can cross to Mirage well without a guide.",
    "memory sun-eaten king name": "The Sun-eaten king",
    "memory sun-eaten king desc": "You beat the last king of the Buried city. You remember the way down to his throne, and the well-keeper will believe you in any life.",
    "memory great caravan name": "The great caravan",
    "memory great caravan desc": "Every summer, a great caravan from beyond the sands stops at Mirage well for three days, with goods you can find nowhere else.",
    "memory autumn rains name": "The autumn rains",
    "memory autumn rains desc": "In autumn, the rains come to the desert for a week, and the oasis gardens bloom with rainbloom, which grows nowhere else.",

    "achievement sand-walker name": "Sand-walker",
    "achievement sand-walker desc": "Charted every secret of Duneveil",
    "achievement sand-walker title": "Sand-walker",
    "achievement sunbreaker name": "Sunbreaker",
    "achievement sunbreaker desc": "Beat the Sun-eaten king, the guardian of Duneveil",
    "achievement sunbreaker title": "Sunbreaker",
    "achievement friend of the wells name": "Friend of the wells",
    "achievement friend of the wells desc": "Reached 1000 reputation in Duneveil",
    "achievement friend of the wells title": "Friend of the wells",

    "desert guide description": "A woman wrapped in indigo from head to foot, sitting in the shade of a cart with a camel that chews and stares. Her eyes are creased from looking at the sun.",
    "desert guide hello": "Are you waiting for someone?",
    "desert guide hello answ": "For a caravan that's three days late. *[She shrugs]* The sand doesn't care about calendars. I guide people to Mirage well, two days south, across Duneveil. Those who go alone walk in circles until the water runs out, and the jackals do the rest.",
    "desert guide desert": "Could you take me to Mirage well?",
    "desert guide desert answ": "I could. Four silver, and you walk when I say walk and rest when I say rest, even if you think you're not tired. We cross at night and in the morning, and we lie in the shade at noon. Pay me once, and I'll take you across whenever you want to go.",
    "desert guide heat": "Is the heat really that bad?",
    "desert guide heat answ": "By day, the sand burns through your boots, and the air burns your lungs. Out on the dunes, it saps your strength and makes your arms heavy. Those who've lived with it long enough learn to bear it, but that takes years, or a lot of walking in the sun. Water helps. A hat helps. And at night you'll freeze, so bring a coat.",
    "desert guide remember": "I know the wells already.",
    "desert guide remember answ": "*[She looks at you for a long moment]* You do, don't you? The well with the broken pulley, the two rocks like camels' humps, the dead palm. Then you don't need me. Go with the wind at your back.",
    "desert guide hire": "Pay the guide (4 silver)",
    "desert guide hire answ": "*[She counts the coins, then ties them into her sleeve]* Good. The road is yours. Walk at night, drink before you're thirsty, and don't follow the lights you see over the dunes.",

    "well-keeper description": "An old woman with a face like a dried fig and a ring of bronze keys at her belt, who sits by the well and knows how much water every family drew today.",
    "well-keeper hello": "Who are you?",
    "well-keeper hello answ": "I keep the well. Everyone in Mirage well drinks because I let them, and they all know it. *[She laughs]* You crossed the sand. That's a good start. Most strangers come in on a camel, half dead, and leave the same way.",
    "well-keeper wells": "How does anyone find their way over the sand?",
    "well-keeper wells answ": "By the wells. *[She unrolls a map of goatskin, drawn in brown ink]* This one, half a day from the farms, with the broken pulley. This one, by the two rocks. This one, by the dead palm. Remember them, and you'll never need a guide. Most people forget. You look like someone who doesn't.",
    "well-keeper city": "What lies under the sand out on the flats?",
    "well-keeper city answ": "A city. Older than the oasis, older than the town. Its king was so afraid of dying that he swallowed the sun, and the city never saw another evening, until the sand came over it. Out past the flats, in the Sandsea, the worms sometimes dig down to its towers. Nobody who goes in to look for the gold comes back richer.",
    "well-keeper king": "The palace under the sand is empty of guards.",
    "well-keeper king answ": "*[Her keys stop jingling]* Then he's awake. The king who ate the sun. Our grandmothers left salt for him so that he'd sleep. If his sentinels have fallen, he'll stand up from his throne. His fire burns those who touch it, and he drinks the warmth of the living. Go carefully, or don't go.",
    "well-keeper king remember": "I know the way to the throne of the Sun-eaten king.",
    "well-keeper king remember answ": "*[She listens to you describe the painted halls, the golden sentinels, the throne at the bottom]* You've been down there. I don't know how, but you have. Then take the old road: past the obelisk, follow its shadow at noon, and the sand will open for you.",

    "water-seller description": "A boy with a goatskin over each shoulder and a brass cup on a chain, who sings the price of water as he walks.",
    "water-seller hello": "How much for water?",
    "water-seller hello answ": "Two coppers a cup in town, a skin for three! Out on the dunes, a skin is worth your life, and I'll sell it to you for the same price. *[He grins]* Drink it before you're thirsty, and the sun bites less.",
    "water-seller storms": "What happens in a sandstorm?",
    "water-seller storms answ": "The sky goes yellow, then red, then you can't see your hand. Two days out of every nine, near enough, from late morning to evening. The salt cutters stop working, the caravans wait, and out on the Sandsea the dust devils dance and the worms come up. Stay inside, if you're clever.",
    "water-seller draughts": "Is there anything stronger than water against the heat?",
    "water-seller draughts answ": "Sage. *[He holds up a bundle of grey leaves]* Brewed strong with a drop of honey, it keeps your blood cool all day. I'll tell you how my mother made it, if you buy the sage from me.",

    "glassblower description": "A broad man with singed eyebrows and arms covered in little burn scars, who turns a glowing bulb of glass on the end of a pipe.",
    "glassblower hello": "Where does your glass come from?",
    "glassblower hello answ": "The Glass flats, half a day out. White sand, the best for glass in the whole world. *[He puffs the bulb into a bottle]* And sometimes, where the lightning struck, you find sunglass: glass that the sky made, yellow and warm. Worth more than anything I can blow.",
    "glassblower sunglass": "What can be made from sunglass?",
    "glassblower sunglass answ": "Lenses. Ground right, a lens of sunglass gathers the light into a point that lights a pipe or burns through leather. The scholars in the town pay a fortune for them. *[He shows you how to grind one]* Three shards for a lens, and patience. A lot of patience.",

    "caravanserai keeper description": "A tall man in a white robe with a curved knife at his belt, who counts the camels in his courtyard twice a day.",
    "caravanserai keeper hello": "Do you have a room?",
    "caravanserai keeper hello answ": "Eighty coppers for three nights, and the walls are thick enough that you won't hear the camels. Much. *[He hands you a key]* The caravans come and go at dawn, so don't be surprised by the noise.",
    "caravanserai keeper caravan": "When do the caravans come?",
    "caravanserai keeper caravan answ": "The spice caravan leaves for the town every Sunday before dawn, and starts back from the town every Wednesday. But in summer, the great caravan comes from beyond the sands: a hundred camels, silks, gems, things you've never seen. Three days, then it's gone for a year.",
    "caravanserai keeper rains": "Does it ever rain here?",
    "caravanserai keeper rains answ": "Once a year, in autumn, for a week. The whole town goes out to stand in it. And the morning after the first rain, the gardens are white with rainbloom, a flower you won't find anywhere else in the world. It's gone in a week.",

    "duneveil guild clerk description": "A guild clerk in a white turban, with ink-stained fingers and a ledger weighed down with a stone against the wind.",
    "duneveil guild clerk hello": "The guild has a branch here?",
    "duneveil guild clerk hello answ": "In the old watchtower, yes. The caravans pay well to have the roads cleared of raiders and the worse things in the sand. The board's on the wall, and contracts here count with the guild like anywhere else.",

    "board guild duneveil": "The guild's board in Mirage well",
    "board glassblower": "The glassblower's orders",

    "world event great caravan name": "The great caravan",
    "world event great caravan desc": "Once a year, a great caravan from beyond the sands stops at Mirage well for three days, with rare goods.",
    "world event great caravan notice": "A line of camels winds over the dunes towards Mirage well: the great caravan has come!",
    "world event great caravan witness": "The square of Mirage well is full of camels, tents and merchants shouting in languages you don't know.",
    "world event autumn rains name": "The autumn rains",
    "world event autumn rains desc": "For a week every autumn, rain falls on the desert, and the oasis gardens of Mirage well bloom.",
    "world event autumn rains notice": "Grey clouds pile up over Duneveil: the autumn rains have come to the desert!",
    "world event autumn rains witness": "The whole of Mirage well stands in the rain, laughing, and the gardens are turning white with flowers.",

    "bestiary sun-eaten king memory note": "You remember his fight: the sun in his chest dims for a moment after each blow he lands, and his guard drops with it",
}

const scattered_isles = {
    "region scattered isles name": "The Scattered isles",
    "region scattered isles desc": "Islands far out at sea, two and a half days by ship from Brinemouth: Turtleback isle and its pearl lagoon, Thunderhead isle under its endless storm, the wreckers' atoll, and, deep under the whirlpool, a temple the sea took. Warm and mild, but much of it is under water.",

    "memory charted isles name": "The isles charted",
    "memory charted isles desc": "You know every secret of the isles, from the turtle stone to the wreckers' hoard. When you come back, you'll find them at once.",
    "memory maw name": "The Maw",
    "memory maw desc": "You beat the beast at the bottom of the whirlpool. You remember the way down through the drowned temple, and the tide-speaker will believe you in any life.",
    "memory turtle hatching name": "The turtle hatching",
    "memory turtle hatching desc": "Every summer, the turtles hatch on the beaches of Turtleback isle for two nights, and the monitors come down to the shallows to feed on them.",
    "memory pearl moon name": "The pearl moon",
    "memory pearl moon desc": "Under the full moon at the end of summer, for three nights, the beds of the Pearl lagoon give black pearls, which are found at no other time.",

    "achievement islander name": "Islander",
    "achievement islander desc": "Charted every secret of the Scattered isles",
    "achievement islander title": "Islander",
    "achievement mawbreaker name": "Mawbreaker",
    "achievement mawbreaker desc": "Beat the Maw, the guardian of the Scattered isles",
    "achievement mawbreaker title": "Mawbreaker",
    "achievement pearl of the isles name": "Pearl of the isles",
    "achievement pearl of the isles desc": "Reached 1000 reputation in the Scattered isles",
    "achievement pearl of the isles title": "Pearl of the isles",

    "spell tidebreath name": "Tidebreath",
    "spell tidebreath desc": "The sea fills your lungs and breathes for you: under water, you don't drown. Keep it up to stay down as long as you like.",

    "isles harbourmaster description": "A short, wide woman with a captain's coat over a fisherwoman's smock, a slate of timetables under one arm and a whistle on a cord.",
    "isles harbourmaster hello": "Is this your harbour?",
    "isles harbourmaster hello answ": "Every boat that comes in or goes out, I know about it, and most of them I've scolded. *[She looks you up and down]* Off the isles ship, are you? Welcome to Shellharbour. Mind the nets, mind the divers, and don't swim past the reef unless you want to meet what lives there.",
    "isles harbourmaster isles": "What's out there, beyond Turtleback?",
    "isles harbourmaster isles answ": "Thunderhead, to the north, under a storm that hasn't stopped since my grandmother's grandmother. The wreckers' atoll to the west, where they light false beacons on bad nights. And the whirlpool, out past the lagoon, that never closes. There was a temple under it, they say, before the sea came up. Nobody who dived for it came back up.",
    "isles harbourmaster boats": "How do I get to the other isles?",
    "isles harbourmaster boats answ": "*[She taps her slate]* The Thunderhead boat leaves at seven and at three, and comes back at eleven and seven, if the boatman's brave that day. The atoll boat leaves at eight and comes back at five. The isles ship sails for Brinemouth on Mondays and Thursdays, and the fishing fleet on Sundays before dawn: it takes anyone who'll haul nets for nothing, but it fishes all the way. And at low tide, you can walk the reef to the atoll, if you're quick about it.",

    "pearl trader description": "A thin old man with a jeweller's lens screwed into one eye and trays of pearls on a table in the shade, sorted by size down to the grain.",
    "pearl trader hello": "Are these all from the isles?",
    "pearl trader hello answ": "Every one. *[He rolls a pearl across his palm]* Seed pearls from the lagoon, a few sea pearls from the deep beds, coral from the reef. On the mainland, they're worth twice what I ask. That's why I ask it here.",
    "pearl trader pearls": "Where do the best pearls come from?",
    "pearl trader pearls answ": "From the beds of the Pearl lagoon, and from the clamjaws on the Coral shelf, if you can get one open without losing a hand. The divers bring up more under a full moon: the oysters open to look at it, they say. And once a year, at the end of summer, the full moon makes black pearls. Three nights, then nothing for a year.",
    "pearl trader jewels": "Do you make jewels too?",
    "pearl trader jewels answ": "Small ones. *[He shows you a fish carved from red coral, on a silver chain]* A coral charm: three branches of coral and a little silver. The sailors swear it keeps them from drowning. It doesn't, but it keeps them alive in other ways. Here, I'll show you how to carve it.",
    "pearl trader pendant": "Could you teach me to set a sea pearl?",
    "pearl trader pendant answ": "*[He looks at you for a long time through his lens]* The isles know you now, so I'll tell you. A sea pearl, two ingots of gold, and a steady hand. A pendant like that turns curses aside and keeps the mind clear. Don't sell it on the mainland for less than it's worth.",

    "isles fishwife description": "A loud woman with salt-white hair and forearms like a sailor's, gutting snapper with a knife she never seems to look at.",
    "isles fishwife hello": "What's good today?",
    "isles fishwife hello answ": "Snapper, fresh off the reef! Eel, if you're brave. Kelp by the armful. *[She slaps a fish down]* And if you're going diving, I've a few of the tide-speaker's green draughts. Ugly stuff. Saves your life.",
    "isles fishwife kelp": "What's the kelp for?",
    "isles fishwife kelp answ": "Soup, bread, cloth, rope, and the tide-speaker's draught, the one that lets you breathe under water. She uses it with a ground pearl. Don't ask me why a pearl. Ask her. She'll tell you it's the moon in it.",

    "tide-speaker description": "A tall woman in a robe the green of deep water, barefoot, with shells woven into her braids and eyes that seem to look at something far below you.",
    "tide-speaker hello": "Who are you?",
    "tide-speaker hello answ": "I speak for the tide. *[She smiles]* That's what the islanders say. I listen to the sea, and I tell them when it's angry. It's angry more often than it used to be. Something under the whirlpool is waking.",
    "tide-speaker breath": "How do the divers stay down so long?",
    "tide-speaker breath answ": "They hold their breath and pray. The ones who dive deep drink my draught: kelp, a seed pearl ground fine, and a little of the sea. *[She shows you how]* For three hours, the water fills your lungs like air. Don't let it run out down there. The sea is not kind to those who forget it.",
    "tide-speaker drowned": "What was the temple under the whirlpool?",
    "tide-speaker drowned answ": "A temple of the drowned god, from when the isles were mountains and the sea was far away. Its priests fed a beast to keep the god happy, and the beast grew, and grew, until it swallowed the sea and the temple with it. They're still down there, singing. I hear them on calm nights.",
    "tide-speaker tidebreath": "I've felt magic in your voice. Can you teach me to breathe the sea?",
    "tide-speaker tidebreath answ": "*[She takes your hands and holds them under the water of a tide pool]* You ward yourself against fire and cold. Ward yourself against the air, then: let the sea in, and ask it to breathe for you. *[The water in your palms turns cold, then warm]* There. Tidebreath. It lasts as long as your mana holds.",
    "tide-speaker temple": "There are steps going down below the Coral shelf.",
    "tide-speaker temple answ": "*[She closes her eyes]* The temple steps. Then the sea has opened the way. Go down if you must, but go down breathing, and go down armed. Its acolytes don't know they're dead, and its golems were made to crush anyone who comes in without the god's blessing.",
    "tide-speaker maw": "The sanctum under the whirlpool is empty of priestesses.",
    "tide-speaker maw answ": "Then nobody is feeding it. *[The shells in her braids rattle]* The Maw, the god's beast. It'll come up through the whirlpool to find its own food, and it's always hungry. Its wounds close as fast as the water. If you mean to fight it, you'll need to hit it harder than the sea can heal it.",
    "tide-speaker maw remember": "I know the way down to the Maw.",
    "tide-speaker maw remember answ": "*[She listens to you describe the green steps, the singing nave, the roaring sanctum]* You've been down there, and come back. I don't know how. The sea doesn't give back what it takes, as a rule. Then go: the way is open to you, the steps, the nave, the sanctum, and the whirlpool.",

    "driftwood innkeeper description": "A one-legged man with a wooden leg carved like a mermaid's tail, who pours rum with a heavy hand and tells stories with a heavier one.",
    "driftwood innkeeper hello": "Do you have a room?",
    "driftwood innkeeper hello answ": "A silver and a half for three nights, and the hammocks are dry. Mostly. *[He hands you a key on a cork]* The whole inn's made of wrecks, you know. Every board has a story. Some of them knock at night.",
    "driftwood innkeeper hatching": "Anything worth seeing on the isles?",
    "driftwood innkeeper hatching answ": "In the middle of summer, for two nights, the turtles hatch on the beaches. Thousands of them, little as your thumb, running for the sea under the moon. The whole town goes down to watch, and the children chase the gulls away. The monitors come too, mind. Bring a spear.",
    "driftwood innkeeper moon": "What about the full moon? The divers talk of it.",
    "driftwood innkeeper moon answ": "The pearl moon! At the end of summer, the last full moon before autumn. Three nights when the lagoon gives black pearls, and every diver on the isles goes down. The ones who come up with one drink here for a year. The ones who don't, drink here anyway.",

    "isles guild clerk description": "A sunburnt guild clerk in a straw hat, with a ledger wrapped in oilcloth against the spray.",
    "isles guild clerk hello": "The guild has a branch here too?",
    "isles guild clerk hello answ": "On the quay, yes, in the old salt store. The fishers pay to have the shallows cleared, the pearl trader pays for coral, and there are people who'd pay a lot to see the wreckers gone. The board's by the door, and contracts here count with the guild like anywhere else.",

    "castaway description": "A man burnt dark by years of sun, in the rags of a ship's officer's coat, with a beard down to his belt and a careful look at the sea.",
    "castaway hello": "Do you live here?",
    "castaway hello answ": "Eleven years, by the notches on my door. *[He gestures at the upturned hull]* My ship came onto this reef one stormy night, following a light that shouldn't have been there. I swam. The others didn't. I stayed, to see who lit the light.",
    "castaway wreckers": "Who lit it?",
    "castaway wreckers answ": "The wreckers, on the far side of the atoll. Corsairs, and a sea-witch who sells them their storms. They light false beacons on bad nights, and the ships come onto the reef, and they finish what the reef starts. *[His jaw tightens]* If you're going over there, I'll pray for you. And for them, a little.",
    "castaway reef": "How did you get here from Shellharbour?",
    "castaway reef answ": "At low tide, the reef comes out of the water, all the way from Turtleback to here. Four hours of walking on coral, with the sea on both sides. Don't get caught halfway when the tide turns. Or learn to swim like a fish, and then it doesn't matter.",

    "board guild scattered isles": "The guild's board on the quay of Shellharbour",
    "board pearl trader": "The pearl trader's orders",

    "world event turtle hatching name": "The turtle hatching",
    "world event turtle hatching desc": "For two nights in the middle of summer, the turtles hatch on the beaches of Turtleback isle, and the monitors come down for them.",
    "world event turtle hatching notice": "On the beaches of Turtleback isle, the sand is moving: the turtles are hatching!",
    "world event turtle hatching witness": "The whole of Shellharbour is on the beach with lanterns, and thousands of little turtles run for the sea. The children give everyone a seed pearl for luck.",
    "world event pearl moon name": "The pearl moon",
    "world event pearl moon desc": "For three nights under the last full moon of summer, the beds of the Pearl lagoon give black pearls.",
    "world event pearl moon notice": "The moon rises full and huge over the isles, and the divers run to the Pearl lagoon: the pearl moon has come!",
    "world event pearl moon witness": "The lagoon is silver under the moon, full of divers, and every few minutes, someone comes up shouting with a black pearl in their fist.",

    "bestiary maw memory note": "You remember its fight: each time the whirlpool turns, it opens its mouth to swallow the sea, and its throat is soft for a moment",
}

const frostmarch = {
    "region frostmarch name": "Frostmarch",
    "region frostmarch desc": "The snowfields and glaciers north of the mountains, two days over the High pass: Rimehold behind its black wall, the glacier and the caves under it, the tundra where the herds pass, the fields under the northern lights, and the barrows of the old kings. Cold all year, and bitter in winter.",

    "memory charted frostmarch name": "The march charted",
    "memory charted frostmarch desc": "You know every secret of Frostmarch, from the warden's roll to the hermit's hoard. When you come back, you'll find them at once.",
    "memory north road name": "The north road",
    "memory north road desc": "Above the High pass, cairns of black stone mark a road going north over the snowfields to Rimehold. You'd find the first one in any life.",
    "memory frostback name": "The Frostback",
    "memory frostback desc": "You beat the beast under the glacier. You remember the barrow and the black ice, and the march-warden will believe you in any life.",
    "memory thaw name": "The thaw",
    "memory thaw desc": "At midsummer, for five days, the glacier melts: the meltwater floods the Ice caves and washes rime-iron out of the rock at its foot.",
    "memory long night name": "The long night",
    "memory long night desc": "At midwinter, for three days, the sun doesn't rise over the march: the northern lights come down, and their creatures roam the tundra and the glacier.",

    "achievement marcher name": "Marcher",
    "achievement marcher desc": "Charted every secret of Frostmarch",
    "achievement marcher title": "Marcher",
    "achievement frostbreaker name": "Frostbreaker",
    "achievement frostbreaker desc": "Beat the Frostback, the guardian of Frostmarch",
    "achievement frostbreaker title": "Frostbreaker",
    "achievement shield of the march name": "Shield of the march",
    "achievement shield of the march desc": "Reached 1000 reputation in Frostmarch",
    "achievement shield of the march title": "Shield of the march",

    "craft longhouse": "Work at the bench and forge of your longhouse",

    "march-warden description": "A tall woman in a coat of white fur over a shirt of rime-iron scales, with a long axe on her back and frost in her grey braids. She looks at the north as if it owed her something.",
    "march-warden hello": "Are you in charge here?",
    "march-warden hello answ": "Of the wall, the road, and everything north of them that wants to eat us. *[She looks at your clothes, then at your boots]* You came over the pass on foot. Good. Most who try it are found in spring, sitting by a cairn, smiling. Welcome to Rimehold.",
    "march-warden march": "What is the march?",
    "march-warden march answ": "The last land before the ice. Rimehold, a few camps on the tundra, the miners at the glacier, the fishers on the lake. And north of us, the glacier, the barrows of the old kings, and the lights. *[She taps her axe]* Somebody has to stand between the south and all that. We do.",
    "march-warden cairns": "Who built the cairns on the road?",
    "march-warden cairns answ": "The first people of the march, going south. Black stones with a white one on top, one every mile from the High pass to our gate. *[She smiles for the first time]* Remember them: above the pass, look for the first cairn, and you'll never lose the road, whatever the snow does.",
    "march-warden barrow": "The hunters showed me a barrow on the tundra.",
    "march-warden barrow answ": "The Barrow of the old kings. *[Her face closes]* They ruled the march when it was green, before the ice. Their guards still stand at their doors, and the kings themselves sit on their thrones and drink the warmth of anyone who comes close. Go armed, and come out before you feel too cold to care.",
    "march-warden frostback": "The barrow's guards are fallen. The glacier groans.",
    "march-warden frostback answ": "*[She is silent for a long time]* Then it's waking. The Frostback, the beast under the glacier. The old kings kept it asleep, the songs say, with their guards and their silver. Now nobody does. If it comes out, the march is gone. Go down to the black ice under the glacier and finish it, if you can. If you can't, run, and warn us.",
    "march-warden frostback remember": "I know the way down to the Frostback.",
    "march-warden frostback remember answ": "*[She listens to you describe the barrow's halls, the black ice, the back like a glacier's flank]* You've been there. I don't know when, and I don't think I want to. *[She hands you the barrow's key]* Go. The march will remember you, this time too.",

    "furrier description": "A broad man in a coat that he must have made himself, white and grey and silver, with needles stuck in his collar and a scraping knife in his hand.",
    "furrier hello": "Are all these furs from the march?",
    "furrier hello answ": "Every one. *[He runs his hand down a white pelt]* Frostfur: lynx, wolf, bear, from the beasts of the north. The cold makes their coats so thick the snow can't get in. In the south they'd pay a fortune for it. Here, it's what keeps us alive.",
    "furrier furs": "Where does the best frostfur come from?",
    "furrier furs answ": "The bears of the tundra, if you can find one before it finds you. The wolves give a good pelt too, and the lynxes on the glacier. The mammoths, in autumn, have the longest fur of all, but you'd need a ladder. *[He laughs]* Bring me pelts, and I'll pay you well for them.",
    "furrier coat": "Could you teach me to work frostfur?",
    "furrier coat answ": "*[He hands you his scraping knife]* Six pelts, scraped thin, oiled with fish oil and worked soft between your hands for a day. That's one piece of worked fur. Eight of those make a coat, the kind we wear in the long night. Inside it, the cold is a rumour.",

    "rime smith description": "A short, scarred woman with arms like a bear's and a leather apron singed black, who handles cold rime-iron bare-handed as if it were bread.",
    "rime smith hello": "What metal is that? It rings like a bell.",
    "rime smith hello answ": "Rime-iron. *[She strikes an ingot with her hammer, and it sings]* It comes out of the rock beside the glacier, pale blue, and it remembers the ice: it never rusts, never quite warms, and holds an edge through a winter of use. The miners bring me the ore, and I make it worth something.",
    "rime smith rime": "How do you smelt it?",
    "rime smith rime answ": "Hotter than iron, and longer. Five lumps of ore to an ingot, and a good coal fire, and patience. *[She shows you how to stack the furnace]* If it comes out cracked, the fire wasn't hot enough. If it comes out blue and ringing, you've done it.",
    "rime smith torc": "What do the warriors wear around their necks?",
    "rime smith torc answ": "*[She looks at you a long while]* The march knows you now, so I'll tell you. A torc of rime-iron: two ingots twisted together, with gold at the ends. It holds the cold away from your heart, and keeps the heart steady. Every shield of the march wears one.",

    "hearth-keeper description": "A round, red-cheeked woman with a ladle in one hand and a jug of mead in the other, who never seems to stop moving between the long fire and the benches.",
    "hearth-keeper hello": "Do you have a bed for the night?",
    "hearth-keeper hello answ": "A silver and a fifth for three nights, in the lofts above the fire, where the heat rises. *[She pours you a cup of something steaming]* And drink this. Spiced mead, hot. You'll want a flask of it in your coat when you go out, the cold out there doesn't forgive.",
    "hearth-keeper thaw": "Does the snow ever melt here?",
    "hearth-keeper thaw answ": "Once a year, at midsummer, for five days. The glacier weeps, the streams run high, and the Ice caves under it fill with water, so the trolls come out. *[She sighs]* The miners love it: the meltwater washes the rime-iron out of the rock. Nobody else does.",
    "hearth-keeper night": "What's the long night?",
    "hearth-keeper night answ": "At midwinter, the sun doesn't come up for three days. The lights come down out of the sky instead, and the things that live in them walk on the tundra and the glacier, not just on the fields. *[She makes a sign]* We stay in here, by the fire, and sing loud.",

    "ice-fisher description": "A thin old man wrapped in so many furs that only his nose and a pipe show, sitting on a stool by a hole in the ice with a line in his mittens.",
    "ice-fisher hello": "Biting today?",
    "ice-fisher hello answ": "Always, under the ice. *[He pulls up a red-bellied fish]* Char. Fat with the cold, best fish there is. Sit, if you've a line. The lake's big enough for two, and the fish don't mind company.",
    "ice-fisher lake": "How deep is the lake?",
    "ice-fisher lake answ": "Nobody knows. My father dropped a line with a stone on it, all the line he had, and never touched the bottom. *[He puffs his pipe]* And some nights, you hear it hum. Like something big, breathing, far down.",
    "ice-fisher hermit": "Who lives on the isle out there?",
    "ice-fisher hermit answ": "The hermit. Been there longer than I've been alive. In winter, when the lake freezes hard, you can walk out to him: four hours on the ice. The rest of the year, only his boat goes there, and he comes for nobody. *[He shrugs]* He's harmless. What's under his isle, I couldn't say.",

    "tundra hunter description": "A young woman in a hood of wolf's fur, with a bow taller than she is and a face burnt brown by the snow's glare.",
    "tundra hunter hello": "What do you hunt out here?",
    "tundra hunter hello answ": "Whatever the herds bring. *[She points north, at the flat white world]* Elk in spring and summer, when they come up for the lichen. Mammoths in autumn and winter, when they come down from the ice. And the wolves and the bears, who follow both, and sometimes follow us.",
    "tundra hunter herds": "Do the herds always come?",
    "tundra hunter herds answ": "Always, the same days every year, as far back as the songs go. The elk leave before the first snow, and the mammoths come in behind them. A hunter who knows the seasons eats. *[She grins]* A hunter who doesn't gets eaten.",
    "tundra hunter lights": "What are the lights in the north at night?",
    "tundra hunter lights answ": "The fields under the aurora. At night, the lights come down so low you could touch them, and things made of light walk on the snow there. Wisps, and drakes that hunt them. *[She shivers]* By day the fields are only snow. Go at night, if you go.",

    "hermit of the lake description": "A very old man with a white beard down to his knees, in a robe of patched furs, who walks barefoot on the snow of his isle as if it were summer grass.",
    "hermit of the lake hello": "Don't your feet freeze?",
    "hermit of the lake hello answ": "*[He laughs, and his breath doesn't steam]* They did, sixty years ago. Then I stopped arguing with the cold, and it stopped arguing with me. Come in, come in. You walked over the ice to get here, so you have something to learn.",
    "hermit of the lake cold": "How did you stop feeling the cold?",
    "hermit of the lake cold answ": "You don't stop feeling it. You stop being afraid of it. *[He makes you sit on the snow with him, barefoot, until your feet burn and then go quiet]* Breathe slowly. Let it in. The cold is only the world, touching you. *[After a long while, you feel a little warmer]*",
    "hermit of the lake grotto": "What hums under your isle?",
    "hermit of the lake grotto answ": "*[He looks at the floor of his hut]* Something that froze in the lake when the ice came, a thousand years ago, and has been asleep since. It's been waking, these last winters. I keep the trapdoor shut. *[He looks at your weapons]* You could open it. I wouldn't.",

    "board guild frostmarch": "The march-warden's bounties, on the gate of Rimehold",
    "board rimehold furrier": "The furrier's orders",

    "world event thaw name": "The thaw",
    "world event thaw desc": "For five days at midsummer, the glacier melts: the Ice caves flood, and the meltwater washes rime-iron out of the rock at the Glacier foot.",
    "world event thaw notice": "The glacier is weeping: streams of meltwater pour down its face, and the Ice caves are filling with water. The thaw has come!",
    "world event thaw witness": "The miners of the march are all at the foot of the glacier, picking blue ore out of the washed rock, laughing in the meltwater. One of them presses a few lumps into your hands.",
    "world event long night name": "The long night",
    "world event long night desc": "For three days at midwinter, the sun doesn't rise over the march, and the creatures of the northern lights roam the tundra and the glacier.",
    "world event long night notice": "The sun doesn't rise. Over the march, the northern lights come down, green and violet, and the long night has begun!",
    "world event long night witness": "The whole of Rimehold is in the Hearth hall, singing loud around the long fire, while outside the lights walk in the streets. When they pass the windows, a few motes of light drift in and stay.",

    "bestiary frostback memory note": "You remember its fight: when it rears to breathe its blizzard, the ice of its back cracks open over its heart",
};

const gloamwood = {
    "region gloamwood name": "The Gloamwood",
    "region gloamwood desc": "A forest of endless dusk beyond the Motherwood, reached by following the wisps at night: the Thorn court of the fey and their Briar queen, the moonbark trees, the hollow oaks, the Mirror pools, and the Moonlit glade where the wild hunt sleeps. Nothing there is quite what it looks like.",

    "memory charted gloamwood name": "The Gloamwood charted",
    "memory charted gloamwood desc": "You know every secret of the Gloamwood, from the court's oldest guest to the first queen's crown. When you come back, you'll find them at once.",
    "memory wisps way name": "The wisps' way",
    "memory wisps way desc": "At night, at the edge of the Primeval forest, the wisps of the court dance for whoever looks for them, and lead the way to the Thorn court. You'd find them in any life.",
    "memory lantern widow name": "The Lantern widow",
    "memory lantern widow desc": "You put out the widow's lantern. You remember the glade, the cold light among the moonbark trees, and the herald will believe you in any life.",
    "memory wild hunt name": "The wild hunt",
    "memory wild hunt desc": "On the night of the autumn equinox, the wild hunt rides out of the Moonlit glade and through the Thorn court. A mortal who stands against it wins the court's favour; if no one does, the court scorns mortals until the year turns.",
    "memory court revel name": "The court's revel",
    "memory court revel desc": "After a mortal stands against the wild hunt, the court holds a revel that lasts until the year's end: rarer wonders for sale, and a wilder dance.",
    "memory court scorn name": "The court's scorn",
    "memory court scorn desc": "If no mortal stands against the wild hunt, the court scorns mortals until the year's end, and the Briar queen grants nothing but sight.",

    "achievement wisp-walker name": "Wisp-walker",
    "achievement wisp-walker desc": "Charted every secret of the Gloamwood",
    "achievement wisp-walker title": "Wisp-walker",
    "achievement lantern-breaker name": "Lantern-breaker",
    "achievement lantern-breaker desc": "Beat the Lantern widow, the guardian of the Gloamwood",
    "achievement lantern-breaker title": "Lantern-breaker",
    "achievement friend of the court name": "Friend of the court",
    "achievement friend of the court desc": "Reached 1000 reputation in the Gloamwood",
    "achievement friend of the court title": "Friend of the court",

    "spell clear sight name": "Clear sight",
    "spell clear sight desc": "Washes the glamours out of your eyes: for half an hour, you see through the illusions of the fey.",

    "thorn herald description": "A tall fey in a coat of green leaves and a hat with a heron's feather, holding a staff of thorn with a silver bell on it, who smiles with too many teeth.",
    "thorn herald hello": "Where am I?",
    "thorn herald hello answ": "*[He rings his bell, and the court falls silent]* A mortal, at the Thorn court! Walked in on its own two feet, following the wisps like a moth follows a candle. *[The court laughs]* Welcome, welcome. You're in the Gloamwood, where the sun has just set and always will. Do try not to eat anything.",
    "thorn herald court": "Who rules here?",
    "thorn herald court answ": "The Briar queen, on her throne of roots, who was old when your kingdoms were mud huts. *[He bows towards her]* She makes bargains with mortals, if they amuse her. Everything has a price here, mortal: your blood, your magic, your time, a piece of your soul. Pay it, and she gives gifts no king could.",
    "thorn herald wisps": "How did I find my way here?",
    "thorn herald wisps answ": "The wisps found you. *[He laughs]* At night, at the edge of the old forest, they dance for anyone who looks for them. A mind that wanders, they lead in circles until it drops. A mind that holds, they lead here. Remember that, mortal: look for them at night, and hold on to yourself.",
    "thorn herald hunt": "What's the horn I hear at night?",
    "thorn herald hunt answ": "*[His smile goes thin]* The hounds of the wild hunt, dreaming in the glade. On the night when day and night are equal, in the autumn, the hunt rides out, through the court and the wood, and takes what it catches. No fey stands against it. *[He looks at you]* A mortal might. It's been a long time since one did.",
    "thorn herald glade": "The Mirror pools are quiet now.",
    "thorn herald glade answ": "Quiet? You've drowned half their nymphs and skinned their foxes. *[He laughs, delighted]* The queen is amused. She says you may walk in her Moonlit glade, beyond the moonbark trees, where her knights keep watch and the hounds of the hunt sleep. Except when the moon is new. Then nobody walks there.",
    "thorn herald widow": "The glade's knights have fallen.",
    "thorn herald widow answ": "*[For once, he doesn't smile]* Then she'll come for you. The Lantern widow. Three hundred years ago the hunt took her husband, and she walked into the wood with a lantern to bring him back. She's still walking. She takes every mortal for him, and when she sees they aren't, she grieves. Her grief is cold, mortal. Put out her lantern, if you can.",
    "thorn herald widow remember": "I've seen the widow's lantern before.",
    "thorn herald widow remember answ": "*[He listens to you describe the glade, the cold blue light, the woman in grey]* You've been there. In another dusk, perhaps. *[He rings his bell]* The court remembers what mortals forget. Go, then. The glade and the widow's grove are open to you.",
    "thorn herald revel": "Why is everyone dancing?",
    "thorn herald revel answ": "For you, mortal! *[He spins on his heel]* You stood against the hunt, and the hunt rode around you. The queen hasn't laughed so much in a century. The court will revel until the year turns, and the revel's sellers have brought out their rarest things.",
    "thorn herald scorn": "Why won't anyone look at me?",
    "thorn herald scorn answ": "*[He sniffs]* The hunt rode through the court, and no mortal stood against it. The court remembers why it stopped caring for your kind. The queen will grant you sight, because she's not cruel. Nothing else, until the year turns.",

    "briar queen description": "A fey woman on a throne of roots and briars, crowned with thorns that flower, with skin like birch bark and eyes like a cat's in the dark. She watches you as if she's already decided what you'll pay.",
    "briar queen hello": "*[Bow to the queen]*",
    "briar queen hello answ": "*[She smiles, and the briars of her throne bloom]* Good manners, in a mortal. How rare. Come closer. I don't bite, unless we agree on it.",
    "briar queen bargains": "What do you offer?",
    "briar queen bargains answ": "Gifts, little mortal. Strength like thorns, a glamour of my own on you, eyes that see through all my court's tricks, and, for those who have lived before, my favour. *[She holds out a hand]* And each has its price: blood, or the magic in you, or a slice of your soul. Nothing for nothing. Never nothing for nothing.",
    "briar queen thorn blessing": "Give me strength like your thorns.",
    "briar queen thorn blessing answ": "*[She pricks your hand with a thorn of her crown, and drinks a drop]* There. Your skin is bark, and your arm is a branch in a storm.",
    "briar queen glamour": "Put your glamour on me.",
    "briar queen glamour answ": "*[She draws the magic out of you like a thread out of cloth, and weaves it around you]* Now you're never quite where they think you are. Mind you don't lose yourself.",
    "briar queen sight": "Let me see your court as it is.",
    "briar queen sight answ": "*[She touches your eyelids with cold fingers, and something leaves you with the warmth]* Look now. Not as pretty, is it? Nothing ever is.",
    "briar queen favour": "Grant me your favour.",
    "briar queen favour answ": "*[She reaches into your chest, not quite in your body, and takes a handful of something that shines]* A piece of what you've gathered in this life. You'll gather more. And for three days, everything you learn, you'll learn faster: my court will whisper the answers to you.",

    "court seer description": "A small, bent fey with an owl's face, wrapped in grey feathers, with a crystal on a string around her neck and eyes that see through everything, you included.",
    "court seer hello": "You look at me as if you can see through me.",
    "court seer hello answ": "I can. *[She hoots softly]* Glamours don't take on me, and they don't take on what's inside you either, the bits you'd rather nobody saw. Don't worry. I've seen worse. Sit.",
    "court seer glamours": "How do I keep the glamours out of my head?",
    "court seer glamours answ": "You hold on. *[She taps your forehead]* A glamour is only a suggestion, mortal. It says: the path goes left, the fox is there, you're tired. A mind that knows itself says: no. Practise saying no. *[She makes you stare into her crystal until your head aches, and then, a little, clears]*",
    "court seer tincture": "Is there a way to see what you see?",
    "court seer tincture answ": "For a while. *[She hands you a phial]* Moonbark, scraped and steeped, with a pinch of glimmer dust to wake it. Two drops in each eye, and the glamours of my court are paint, for two hours. Don't use it at the revels. It spoils the fun.",
    "court seer sight": "Could I learn to clear my eyes with magic?",
    "court seer sight answ": "You have the healer's magic in you, I can see it. *[She puts two feathered fingers on your eyes and murmurs a word]* The same mending that knits skin can wash a glamour out of the eye. Say it like I did. Half an hour, each time, and it costs you little.",

    "moonbark carver description": "A gnarled little fey like a root with a face, sitting on a stump among shavings of silver bark, whittling with a knife of black glass.",
    "moonbark carver hello": "What are you carving?",
    "moonbark carver hello answ": "Moonbark! *[He holds up a strip that glows faintly]* From the silver trees of the grove, an hour from here. It glows like the moon, never rots, and the fey will trade anything for something carved of it. *[He winks]* The mortals outside pay even more.",
    "moonbark carver bark": "How do you cut moonbark?",
    "moonbark carver bark answ": "Gently, and with permission. *[He bows to an imaginary tree]* Strip it, don't hack it, and never take more than a hand's width from one tree in a night. Under the full moon, they shed it for you, and you can take twice as much. Bring me what you strip, and I'll pay.",
    "moonbark carver charm": "What are the charms the fey wear?",
    "moonbark carver charm answ": "*[He looks at you a long while]* The court knows you, so I'll show you. Moonbark, four strips, carved into a closed eye, on a silver ring, dusted with glimmer. It keeps your wits your own, whatever the glamours say, and turns aside a curse or two. *[He hands you the knife]* Your turn.",

    "board guild gloamwood": "The court's tasks, pinned to the thorns by the herald",
    "board moonbark carver": "The carver's commissions",

    "world event wild hunt name": "The wild hunt",
    "world event wild hunt desc": "On the night of the autumn equinox, the wild hunt rides out of the Moonlit glade and through the Thorn court. A mortal who stands against it wins the court's favour.",
    "world event wild hunt notice": "A horn sounds from the glade, long and cold, and every fey of the court goes silent. Hounds bay. The wild hunt is riding!",
    "world event wild hunt witness": "The hunt thunders through the court, and in the dark, as it passes, a silver bell from a rider's harness falls at your feet.",
    "world event wild hunt outcome stood": "a mortal stood against the hunt",
    "world event wild hunt outcome stood text": "The last rider turns its antlered head to you, lowers its lance in salute, and the hunt rides back into the glade. The court roars with laughter and delight.",
    "world event wild hunt outcome rode": "the hunt rode through the court",
    "world event wild hunt outcome rode text": "The hunt rides through the court and away, and no mortal stood against it. In the morning, the fey won't meet mortal eyes.",
    "world event court revel name": "The court's revel",
    "world event court revel desc": "The Thorn court revels in honour of the mortal who stood against the wild hunt, until the year turns.",
    "world event court revel notice": "Music pours out of the Thorn court, harps and drums and laughter: the court is revelling, for you.",
    "world event court revel witness": "A fey you don't know kisses both your cheeks and leaves a handful of glimmer dust in your hair.",
    "world event court scorn name": "The court's scorn",
    "world event court scorn desc": "The Thorn court scorns mortals, since none stood against the wild hunt, until the year turns.",
    "world event court scorn notice": "The Thorn court is cold today: the fey turn their backs as you pass, and the queen's bargains are closed to mortals.",
    "world event court scorn witness": "The herald tells you, without a smile, what happened on the night of the hunt, and what a mortal should have done.",

    "bestiary lantern widow memory note": "You remember her fight: when she lifts her lantern high to look at your face, she isn't guarding herself",
};

const mirefen = {
    "region mirefen name": "Mirefen",
    "region mirefen desc": "The drowned fens past the swamp, a day by the bog witch's punt: her house on stilts, the peat banks, the flooded fields full of leeches, the marsh where corpse lights rise at night, and the keep that sank three hundred years ago, whose dead still keep it.",

    "memory charted mirefen name": "Mirefen charted",
    "memory charted mirefen desc": "You know every secret of Mirefen, from the witch's jars to the keep's war chest. When you come back, you'll find them at once.",
    "memory witch punt name": "The witch's punt",
    "memory witch punt desc": "Three knocks on a dead tree at the edge of the swamp, and the bog witch's name, and her punt comes out of the fog for you, whatever the tribe thinks of you. You'd call it in any life.",
    "memory mire-mother name": "The Mire-mother",
    "memory mire-mother desc": "You killed the oldest thing in the fen, under the drowned keep. You remember the halls, the chapel and the pool, and the witch will believe you in any life.",
    "memory rot bloom name": "The rot bloom",
    "memory rot bloom desc": "In mid-August, for three days, the fen blooms: yellow flowers on every pool, leeches swarming out of the fields, and a rot that drifts as far as the tribe's Sunken grove.",

    "achievement fen-strider name": "Fen-strider",
    "achievement fen-strider desc": "Charted every secret of Mirefen",
    "achievement fen-strider title": "Fen-strider",
    "achievement mire-breaker name": "Mire-breaker",
    "achievement mire-breaker desc": "Beat the Mire-mother, the guardian of Mirefen",
    "achievement mire-breaker title": "Mire-breaker",
    "achievement witch's apprentice name": "Witch's apprentice",
    "achievement witch's apprentice desc": "Reached 1000 reputation in Mirefen",
    "achievement witch's apprentice title": "Witch's apprentice",

    "craft witch cauldron": "Brew at the witch's cauldron",
    "sleep text hammock": "Curl up in the hammock on the witch's porch",

    "bog witch description": "A short, wide old woman in a hat that has seen better centuries, with green teeth, a frog on her shoulder, and eyes as sharp and black as a heron's.",
    "bog witch hello": "Are you the bog witch?",
    "bog witch hello answ": "*[She looks you up and down]* No, I'm the queen of the fairies. *[The frog on her shoulder croaks]* Of course I'm the bog witch. Who else would live out here? Wipe your feet. Not that it helps.",
    "bog witch fen": "What is this place?",
    "bog witch fen answ": "Mirefen. It was farmland once, before the war, with a keep on the hill and a lord who wanted more fields. He tried to drain the fen. *[She cackles]* The fen didn't like that. Now the keep's under the water, the fields grow leeches, and the lord's men still stand guard, which is loyal of them, I suppose.",
    "bog witch punt": "How did your punt know to come for me?",
    "bog witch punt answ": "It comes for the tribe's friends. They're good people, they bring me eels. *[She leans close]* But I'll tell you a secret, since you're polite. Three knocks on a dead tree at the edge of the swamp, and my name, and it comes for anyone. Don't spread it around.",
    "bog witch brews": "What do you brew?",
    "bog witch brews answ": "Everything, dearie. But this you'll need. *[She hands you a jar of brown sludge]* Witch-moss, three handfuls, steeped with a pinch of rotbloom spores. The moss drinks poison, the spores remember rot. Together they purge you of anything nasty, and keep the fen from eating you for a while.",
    "bog witch keep": "The corpse lights went out over the marsh.",
    "bog witch keep answ": "Some of them. *[She points into the fog with her pipe]* Follow the marsh west and you'll find the keep, what's left of it above the water. Its soldiers still guard the gate, its knights walk the halls, and its ladies pray in the chapel at the bottom. Go armed, and take my draughts. The rot down there is older than me.",
    "bog witch cauldron": "Could I brew at your cauldron?",
    "bog witch cauldron answ": "*[She looks at you for a long time, then at the frog, who blinks]* The fen hasn't drowned you yet, so I suppose it likes you. Fine. Use the cauldron. Don't touch the jars on the top shelf, don't stir widdershins, and if it starts talking, stop.",
    "bog witch mother": "The ladies of the chapel are silent.",
    "bog witch mother answ": "*[She puts her pipe down, which she never does]* Then you'll hear her breathing. Under the chapel, there's a well, and under the well, a pool, and in the pool, the Mire-mother. The fen grew around her. She's the one who drowned the keep, when the lord tried to drain her home. She's waking now. If she wakes all the way, the fen will rise to the swamp.",
    "bog witch mother remember": "I know the way down to the Mire-mother.",
    "bog witch mother remember answ": "*[She listens to you describe the halls, the chapel, the pool, the hundred pale eyes]* You've been. I don't know when, and the frog doesn't either. *[She hands you a jar]* Go, then. Down the keep's well. The fen will thank you, in its way.",

    "peat-cutter description": "A thin, quiet man as brown as the peat he cuts, with a long spade on his shoulder and mud to the knees, who never seems to blink.",
    "peat-cutter hello": "You cut the peat here?",
    "peat-cutter hello answ": "Since I was a boy. *[He leans on his spade]* The witch buys it for her fire, and the smiths of the town buy what she doesn't burn. Burns hot and slow, peat. Better than coal, some say.",
    "peat-cutter peat": "Show me how to cut it.",
    "peat-cutter peat answ": "*[He hands you the spade]* Straight down, then under, then lift. Don't twist. Lay them on the bank in rows to dry, and turn them every day. *[He watches you try]* You'll get it. In a year or two.",
    "peat-cutter bloom": "What are the yellow flowers in the pools?",
    "peat-cutter bloom answ": "Rotbloom. They bloom once a year, in the middle of August, three days. *[He spits]* The air goes thick and sweet, the leeches go mad and swarm out of the fields, and the rot drifts all the way to the tribe's grove, so they can't hunt there. The witch gathers the spores. Nobody else goes out.",

    "board bog witch": "The witch's commissions, scratched on a slate by the cauldron",
    "board guild mirefen": "The fen's bounties, nailed to the witch's porch",

    "world event rot bloom name": "The rot bloom",
    "world event rot bloom desc": "For three days in mid-August, the fen blooms: the leeches swarm out of the fields, and the rot drifts into the tribe's Sunken grove, which can't be entered.",
    "world event rot bloom notice": "Yellow flowers have opened on every pool of the fen overnight, and the air is thick and sweet with rot. The rot bloom has come!",
    "world event rot bloom witness": "The witch is out in the fog with a bag over her shoulder, shaking spores off the flowers. She tips a handful into a jar for you.",

    "bestiary mire-mother memory note": "You remember her fight: when she draws back to bite, the pale skin under her ring of teeth is soft",
};

const underdeep = {
    "region underdeep name": "The Underdeep",
    "region underdeep desc": "A whole world under the Mysterious depths, past a gate that only opens to mana: Glimmerhold, the lantern-keepers' town on the shore of a black sea, the glowing fungal forest, the crystal galleries, and the crack in the world where a stair goes down to something asleep. There's no day or night down there; only the Stir.",

    "memory charted underdeep name": "The Underdeep charted",
    "memory charted underdeep desc": "You know every secret of the Underdeep, from the first lantern to the shore past the last light. When you come back, you'll find them at once.",
    "memory thing below name": "The Thing below",
    "memory thing below desc": "You went down the whole stair and fought what sleeps at the bottom of the world. In any life, the second gate opens to your hand, and the lantern-warden will believe you about the way down.",
    "memory dimming name": "The dimming",
    "memory dimming desc": "Early in October, for two days, the great lantern of Glimmerhold falters, and the lantern-keepers run out of crystals to feed it. Five cut deepcrystals would see it through.",
    "memory long dark name": "The long dark",
    "memory long dark desc": "When nobody relit the great lantern, Glimmerhold went dark for three days: the deep trader shut his stall, and the stalkers came up out of the fungal forest.",

    "achievement deepwalker name": "Deepwalker",
    "achievement deepwalker desc": "Charted every secret of the Underdeep",
    "achievement deepwalker title": "Deepwalker",
    "achievement bane of the deep name": "Bane of the deep",
    "achievement bane of the deep desc": "Beat the Thing below, the guardian of the Underdeep",
    "achievement bane of the deep title": "Bane of the deep",
    "achievement lantern-friend name": "Lantern-friend",
    "achievement lantern-friend desc": "Reached 1000 reputation in the Underdeep",
    "achievement lantern-friend title": "Lantern-friend",

    "craft crystal cutter": "Work at the crystal cutter's wheel",
    "sleep text lamplit rest": "Sleep in your room at the Lamplit rest, under a shaded lamp",

    "spell mind ward name": "Mind ward",
    "spell mind ward desc": "Wraps your thoughts in a calm the deep slides off: for half an hour, your Strength of mind is 10 levels higher, against the eldritch places and the unnatural creatures alike.",

    "lantern-warden description": "A tall, grey woman in a long coat with a hundred pockets, a ring of crystal keys on her belt, and eyes that have never seen the sun and are none the worse for it.",
    "lantern-warden hello": "Who are you?",
    "lantern-warden hello answ": "*[She holds a lamp up to your face]* The warden of the lanterns, which makes me the warden of Glimmerhold, since without them there's nothing here but the dark. You came down the stair. Nobody has come down the stair in my life. Sit down before you fall down.",
    "lantern-warden glimmerhold": "What is this place?",
    "lantern-warden glimmerhold answ": "Glimmerhold. Our grandmothers' grandmothers came down the stair, running from something up there. The stories don't agree on what. They found the sea, and the crystals, and they cut them and lit them, and we've kept them lit ever since. *[She points up, at the tower]* The great lantern is the first thing we light and the last thing we'd let go out.",
    "lantern-warden stir": "Why does the ground shake sometimes?",
    "lantern-warden stir answ": "That's the Stir. *[She smiles]* No sun down here, so no days. We have the Stir instead: every twenty hours, for four, the deep moves. The crystals sing, the sea heaves, and the stalkers come out to hunt. The ferryman won't cross while it lasts. You'll learn to feel it coming. We all do.",
    "lantern-warden depths": "There's a crack past the galleries.",
    "lantern-warden depths answ": "The fault. *[She stops smiling]* There's a stair in it, older than us and older than whoever built the gate you came through. It goes down to whatever makes the deep stir. The air in the fault is wrong: it gets into your head. Don't go down without a ward on your mind. The mind-keeper can help.",
    "lantern-warden dimming": "The great lantern is going dark!",
    "lantern-warden dimming answ": "*[She's on the tower stair with an empty basket]* It drank all the crystals we had, and it's still hungry. It does this, every few lifetimes. If it goes out, the town goes dark, and the things in the fungal forest know it. Five cut deepcrystals would see it through. Bring them to the lantern, if you have them.",
    "lantern-warden thing": "The stair ends in the dark. Something breathes there.",
    "lantern-warden thing answ": "*[She sits down, slowly]* Then you've seen more than anyone since the builders. That's the Thing below. When it dreams, the deep stirs. When the deep stirs, it comes up to the last landing, to look at the light. If you mean to fight it, go when it stirs. And may the lanterns see you home.",
    "lantern-warden deep remember": "I know the stair, and what's at the bottom of it.",
    "lantern-warden deep remember answ": "*[She listens to you: the sea, the shore, the galleries, the fault, the sentinels and the choir and the mouth, and the thing in the dark]* Nobody knows that. Nobody could. *[She takes a crystal key off her ring and gives it to you]* The ferryman will take you. Go when it stirs.",

    "deep trader description": "A round, cheerful man with a stall of crystals and mushrooms by the sea steps, who has never been up the stair and asks everyone who has about the sun.",
    "deep trader hello": "What do you sell?",
    "deep trader hello answ": "Glowcaps, crystals, phials, the mind-keeper's draughts, and whatever the ferryman brings back from the other shore. *[He leans over the stall]* And what do you have from up there? Anything that grew in the sun? Anything at all?",
    "deep trader sun": "What do you want to know about the sun?",
    "deep trader sun answ": "Everything! *[He listens, wide-eyed, while you describe it]* And it's up there every day? And then it goes, and comes back? *[He shakes his head]* I'll never get used to the idea. Bring me apples, if you come again. I've heard about apples.",

    "crystal cutter description": "A thin old man with a loupe screwed into one eye and fingers covered in tiny white scars, who talks to the crystals on his wheel more than to people.",
    "crystal cutter hello": "You cut the crystals here?",
    "crystal cutter hello answ": "Every one in Glimmerhold, for fifty years, and my master before me. *[He holds one up to his loupe]* A crystal keeps its light inside. Cut it right, and the light comes out. Cut it wrong, and you've got a pretty stone.",
    "crystal cutter crystals": "Teach me to cut them.",
    "crystal cutter crystals answ": "*[He puts a raw deepcrystal in your hand]* Three of those, ground down to one that's right. Follow the light inside, not the outside; the outside lies. Here. *[He shows you, slowly]* You'll ruin a hundred. Everyone does.",
    "crystal cutter singing": "Some of the crystals hum.",
    "crystal cutter singing answ": "Singing crystal. *[His eye lights up behind the loupe]* It grows when the deep stirs, and only then, in the veins on the Glass shore. It remembers the Stir, and it hums the note. The best I ever cut was a singing crystal. Bring me some, and I'll pay you better than the trader.",
    "crystal cutter pendant": "What else can a crystal be made into?",
    "crystal cutter pendant answ": "*[He takes a pendant out of a drawer and lays it on your palm]* Two cut deepcrystals around a singing one, set in silver. Spells break on it, and the mind stays clear. My master made it. You've got the hands to make one now. Don't sell it to the trader.",
    "crystal cutter wheel": "Could I work at your wheel?",
    "crystal cutter wheel answ": "*[He looks at you for a long time through the loupe]* The deep hasn't killed you yet, so it's decided to keep you. Fine. Use the wheel. Keep it wet, keep your fingers back, and don't cut anything that hums at you unless you mean it.",

    "mind-keeper description": "A small, calm woman with closed eyes, who sits by a brazier of blue glowcaps and seems to know who you are before you speak.",
    "mind-keeper hello": "What do you do here?",
    "mind-keeper hello answ": "I keep minds. *[She doesn't open her eyes]* The deep gets into heads, traveller. Down in the fault, on the stair, there are places that aren't meant to be, and a mind that looks at them too long forgets how to be a mind. I teach people to look away. Or to look, and stay whole.",
    "mind-keeper minds": "How do I keep my mind whole?",
    "mind-keeper minds answ": "*[She takes your hands]* Breathe. Feel the floor under you. Name five things you can see. When the walls bend, they don't; your mind does. Know which is which. *[You sit with her for an hour, and come away steadier]*",
    "mind-keeper draught": "Is there a draught for it?",
    "mind-keeper draught answ": "For those with no mana to spare, yes. *[She hands you a phial of blue]* Three glowcaps, steeped cold, never boiled. It won't make you strong against the deep, but it'll stand you a little straighter for an hour.",
    "mind-keeper ward": "Could I ward my own mind?",
    "mind-keeper ward answ": "*[She opens her eyes, which are white]* You have mana, and you know how to ward a body. A mind is the same, only quieter. *[She lays two fingers on your forehead, and you feel the shape of it]* Hold that, and the deep will slide off you for half an hour. Hold it again on the stair. You'll need to.",

    "deep ferryman description": "A silent, bony man in a long coat of white eel skin, standing in a boat sewn of the same, with a pole as long as a mast.",
    "deep ferryman hello": "You row across the sea?",
    "deep ferryman hello answ": "*[He nods]* Shore to town, town to shore. Not when it stirs. *[He holds out a hand for the fare, then points at the black water]* When it stirs, the sea comes up to look at the light. You don't want to be on it then.",
    "deep ferryman sea": "What's out there, past the lanterns?",
    "deep ferryman sea answ": "*[He's quiet for a long time]* Water. Then more water. My father rowed out once, to see. He came back. He wouldn't say what he saw, but he never rowed past the last lantern again, and neither will I.",
    "deep ferryman fault": "Where does the crack in the rock go?",
    "deep ferryman fault answ": "Down. *[He spits into the sea]* There's a stair in it. The old boats on the shore, the ones with the bones in them: those were ferrymen who took people to the stair. They're waiting for their passengers to come back up.",

    "board crystal cutter": "The crystal cutter's commissions, scratched on a slate by his wheel",
    "board guild underdeep": "The deep's bounties, posted at the foot of the great lantern",

    "world event dimming name": "The dimming",
    "world event dimming desc": "For two days in early October, the great lantern of Glimmerhold falters. Five cut deepcrystals would relight it; if nobody brings them, the long dark follows.",
    "world event dimming notice": "The great lantern over Glimmerhold is flickering, and the light of the town has gone dim and grey. The dimming has come!",
    "world event dimming witness": "The lantern-keepers are out on every ledge with baskets, gathering what crystals they can. One of them presses a handful of glowcaps into your hand, for the dark.",
    "world event dimming outcome relit": "The great lantern was relit",
    "world event dimming outcome relit text": "The great lantern blazed up again over Glimmerhold, fed with the crystals you brought, and the lantern-keepers will remember who brought them.",
    "world event dimming outcome dark": "The great lantern went dark",
    "world event dimming outcome dark text": "Nobody fed the great lantern, and it went out. Glimmerhold lies in the dark, and things are coming up out of the fungal forest.",
    "world event long dark name": "The long dark",
    "world event long dark desc": "For three days after the great lantern went out, Glimmerhold lies in the dark: the deep trader shuts his stall, and the stalkers come out of the fungal forest in numbers.",
    "world event long dark notice": "The great lantern is out, and Glimmerhold is dark but for a few lamps in the windows. The long dark has come!",
    "world event long dark witness": "On the steps below the dead lantern, the lantern-keepers are skinning a stalker that came up out of the forest in the night. They give you the pelts.",

    "bestiary thing below memory note": "You remember its fight: when it rears up to dream at you, the eyes on its underside are shut, and blind",
};

//the Cinder reaches (docs/world.md, W12; src/data/regions/cinder_reaches.js)
const cinder_reaches = {
    "region cinder reaches name": "The Cinder reaches",
    "region cinder reaches desc": "A land of ash and black glass two days beyond Starfall crater, where the smiths of the Ember forge work at the foot of a caldera that is never quite asleep. Ash falls two days out of five, and all day long when the mountain erupts, and the heat of the lava tubes is more than any skill can bear alone",

    "memory charted cinder reaches name": "The Cinder reaches charted",
    "memory charted cinder reaches desc": "You know every secret of the Cinder reaches, from the first anvil to the old caldera road under the ash. When you come back, you'll find them again at once",
    "memory slag king name": "The Slag king",
    "memory slag king desc": "You climbed to the throne of slag on the caldera rim and broke the last king of the old smiths. In any life, the forgemaster shows you the way up the mountain at once",
    "memory summer eruption name": "The summer eruption",
    "memory summer eruption desc": "On the 18th of July, the mountain above the Ember forge erupts for three days, and the lava comes down towards the Cinder flats. The old channel that would turn it is cracked: ten obsidians and a miner's hand would line it again",
    "memory burnt flats name": "The burnt flats",
    "memory burnt flats desc": "When nobody lined the lava channel, the lava ran over the Cinder flats, and for five days nobody could set foot on them",
    "memory autumn eruption name": "The autumn eruption",
    "memory autumn eruption desc": "On the 2nd of September, the mountain erupts again for two days: ash all day, the lava tubes running full, and the salamanders up on the caldera rim",

    "achievement ashwalker name": "Ashwalker",
    "achievement ashwalker desc": "Charted every secret of the Cinder reaches",
    "achievement ashwalker title": "Ashwalker",
    "achievement slag-breaker name": "Slag-breaker",
    "achievement slag-breaker desc": "Beat the Slag king, the guardian of the Cinder reaches",
    "achievement slag-breaker title": "Slag-breaker",
    "achievement forge-friend name": "Forge-friend",
    "achievement forge-friend desc": "Reached 1000 reputation in the Cinder reaches",
    "achievement forge-friend title": "Forge-friend",

    "craft ember forge": "Work at the Ember forge",
    "sleep text smiths bunkhouse": "Sleep in the smiths' bunkhouse, with the forges still ringing outside",

    "spell emberskin name": "Emberskin",
    "spell emberskin desc": "Your skin learns to drink the heat as a smith's hands do: for half an hour, your heat tolerance is 10 degrees higher, enough for the lava tubes",

    "forgemaster description": "A broad woman with forearms like a blacksmith's and no eyebrows left, a leather apron scorched black, and a hammer through her belt that she touches when she thinks",
    "forgemaster hello": "Who are you?",
    "forgemaster hello answ": "*[She doesn't stop hammering]* The forgemaster, which means the forges are mine, and the smiths, and the trouble. You came over the plain? *[She looks at your boots]* Then you're either a smith, a fool, or both. Welcome to the Ember forge",
    "forgemaster enclave": "Why build a town here?",
    "forgemaster enclave answ": "Heat. *[She nods at the mountain]* There's no forge in the world as hot as what's under that, and no ore as good as what it throws up. The old smiths had a town on the rim itself, with a king and a crown. The lava took it, three hundred years ago. We came back down here, and we're still here",
    "forgemaster eruptions": "Does the mountain erupt often?",
    "forgemaster eruptions answ": "Twice a year, as regular as the seasons: in the middle of summer for three days, and early in autumn for two. Then the ash falls all day, the tubes run full, and nothing grows on the flats. *[She shrugs]* We know when. We get ready. Mostly",
    "forgemaster emberglass": "What is that glowing glass?",
    "forgemaster emberglass answ": "Emberglass. Obsidian melted with fireroot until the heat gets caught in it, and stays. *[She holds one up to the light]* You've the hands of a smelter. Here: four obsidians, a fireroot, coal, and more heat than you think. Don't let it cool too fast",
    "forgemaster charm": "Could emberglass be worn?",
    "forgemaster charm answ": "It can. Two drops of it around a fire opal, on silver, and the heat of the world stays a step away from you. The old smiths all wore one. *[She shows you how to set it]* Mind the opal: it cracks if you rush it",
    "forgemaster anvil": "Could I use the great forge?",
    "forgemaster anvil answ": "*[She looks at you for a long time]* You've stood enough ash, and the smiths speak well of you. Yes. The Ember forge is yours to use, as it's theirs. Feed it, and it'll melt anything",
    "forgemaster anvil smith": "Could I use the great forge? I know my way around one",
    "forgemaster anvil smith answ": "*[She hands you her own hammer and watches you strike]* ...You do. Go on, then: the great forge is yours to use. I won't stand between a smith like that and a fire like this",
    "forgemaster king": "Someone sits on a throne of slag up on the rim.",
    "forgemaster king answ": "*[She puts her hammer down]* The Slag king. The last king of the old smiths, who walked into the lava rather than leave his forge, and came back out as that. He's sat up there ever since, and lets nobody past. *[She looks up at the rim]* Adventurers have tried. Bring a ward against the heat, and the guild's best rank, or don't go",
    "forgemaster slag remember": "I know the way up the mountain, and who sits at the top.",
    "forgemaster slag remember answ": "*[She stops hammering, and looks at you as if she's seen you before]* ...You talk like someone who's already been up there. *[She shakes her head]* The fields, the tubes, the rim and the throne: you know the way. I won't waste your time telling you",

    "obsidian trader description": "A thin, quick man with a veil of ashcloth over his face and fingers covered in tiny scars, who sells the reaches' glass and fire to whoever crosses the plain",
    "obsidian trader hello": "What do you sell?",
    "obsidian trader hello answ": "Everything the mountain makes, and some of what it doesn't. *[He lifts his veil]* Obsidian, fireroot, the warden's salve, mantles that keep the ash out. Food, no: food comes over the plain, and it's dear. Buy something, or I'll sell you a story",
    "obsidian trader glass": "Isn't obsidian dangerous to carry?",
    "obsidian trader glass answ": "*[He holds up his scarred hands]* Only if you're careless, and I was, once. Wrap it in ashcloth and it's as safe as bread. The smiths in the Town pay double for it, if you can get it there without cutting your fingers off",

    "ash-warden description": "A short, stocky woman with grey ash in every line of her face, a veil around her neck and a pouch of salve on her belt, who keeps the town's lungs clear",
    "ash-warden hello": "Who are you?",
    "ash-warden hello answ": "*[She coughs, and spits grey]* The ash-warden. When it falls, I make sure nobody chokes in it. When the mountain erupts, I make sure nobody burns in it. You'll want to know me, out here",
    "ash-warden ash": "How do you live with all this ash?",
    "ash-warden ash answ": "You breathe through cloth, slow and shallow, and you don't fight it. *[She shows you how, in through the nose behind the veil, out through the mouth]* Like that. Your chest will hurt the first few times. Then it won't",
    "ash-warden salve": "What is in your pouch?",
    "ash-warden salve answ": "Clearlung salve: fireroot and fat, under your nose and on your eyelids, and for an hour the ash doesn't get in. *[She hands you a pot]* Three fireroots and a phial, crushed and warmed. Make your own: I can't make enough for everyone",
    "ash-warden channel": "The lava is coming down the mountain!",
    "ash-warden channel answ": "*[She's already running]* Towards the flats, yes. There's an old channel the smiths built to turn it, but it's cracked. Line it with obsidian, ten at least, and set them right, a miner's work, and the lava goes past. If not, we lose the flats for a week",

    "fire-speaker description": "An old, thin mage in robes that were once red and are now the colour of ash, with burns up both arms that he doesn't seem to feel, who sits closer to the forges than anyone",
    "fire-speaker hello": "Who are you?",
    "fire-speaker hello answ": "*[He doesn't take his eyes off the forge]* Someone who came to listen to the fire. In the cities they teach you to throw it. Here, you can hear what it says before it's thrown. *[He smiles]* It says very little, and all of it is hot",
    "fire-speaker fire": "Don't the burns hurt?",
    "fire-speaker fire answ": "They did, at first. Then I stopped fighting the heat and let it through me, as the smiths do with their hands. *[He holds his arm over a coal]* Try it. Not with your hand, not yet. Just stand closer than you'd like, and breathe",
    "fire-speaker emberskin": "Could magic let me bear the heat of the tubes?",
    "fire-speaker emberskin answ": "*[He looks at you properly for the first time]* You're awakened, and you've played with fire already. Good. It's not a ward: a ward pushes the heat away, and the heat pushes back. You let it into your skin, and give it nowhere to go. *[He shows you]* Emberskin. Half an hour, and the tubes are only very hot",

    "board forgemaster": "The forgemaster's commissions",
    "board guild cinder reaches": "Adventurers' bounties at the hall of anvils",

    "world event summer eruption name": "The summer eruption",
    "world event summer eruption desc": "The mountain above the Ember forge erupts for three days: ash falls all day, the lava tubes run full, and the lava comes down towards the Cinder flats",
    "world event summer eruption notice": "The ground shakes, and the mountain above the Ember forge throws a column of fire into the sky. The ash comes down like night",
    "world event summer eruption witness": "You stand in the street of the Ember forge as the smiths run past with buckets and veils, and watch the river of fire come down the side of the mountain. The ash-warden is shouting about the old channel",
    "world event summer eruption outcome turned": "The lava turned",
    "world event summer eruption outcome turned text": "The lined channel held: the lava ran past the Cinder flats into its old bed, and the smiths gave whoever lined it emberglass from the hottest forge",
    "world event summer eruption outcome burnt": "The flats burnt",
    "world event summer eruption outcome burnt text": "Nobody lined the old channel, and the lava ran over the Cinder flats: they'll be a sea of black rock, too hot to walk on, for five days",
    "world event burnt flats name": "The burnt flats",
    "world event burnt flats desc": "The lava ran over the Cinder flats, and for five days they're a sea of cooling black rock that nobody can walk on",
    "world event burnt flats notice": "Below the Ember forge, where the flats were, a field of black rock still glows red in its cracks",
    "world event burnt flats witness": "You look down from the forge town at the flats, smoking and black, and break off a piece of the new obsidian at their edge",
    "world event autumn eruption name": "The autumn eruption",
    "world event autumn eruption desc": "The mountain erupts again for two days: ash falls all day, the lava tubes run full, and the salamanders come up onto the caldera rim with the lava",
    "world event autumn eruption notice": "The mountain above the Ember forge rumbles, and throws up fire again. The ash comes back, thicker than ever",
    "world event autumn eruption witness": "You watch from the forge town as salamanders crawl out of the caldera with the lava, and one of them, too slow, is caught by the smiths at the edge of town",

    "bestiary slag king memory note": "You've broken him once, in another life. His crust gives way where the old crown sits on it, and the fire under it burns him as much as you",
};

//Skyreach (docs/world.md, W13; src/data/regions/skyreach.js)
const skyreach = {
    "region skyreach name": "Skyreach",
    "region skyreach desc": "Isles of rock that float in the wind above the Wyrm's roost, where the sky-monks of the Windward abbey walk ropes between towers that sway. Gales blow over the isles three times a day, and throw whoever doesn't hold on from one rock to another; a tempest blows for two days in August, and the Thunder roc nests on the Sunspire above it all",

    "memory charted skyreach name": "Skyreach charted",
    "memory charted skyreach desc": "You know every secret of Skyreach, from the first bell of the abbey to the anchor that hangs under the Stray isle. When you come back, you'll find them again at once",
    "memory thunder roc name": "The Thunder roc",
    "memory thunder roc desc": "You climbed the Sunspire and brought down the Thunder roc, whose wings are the gales of the isles. In any life, you can find the gryphon riders' ledge from the Mountain camp, and the wind-prior shows you the way to the Sunspire at once",
    "memory great tempest name": "The great tempest",
    "memory great tempest desc": "On the 5th of August, a tempest blows over Skyreach for two days without a pause, and the gryphons don't fly. Its eye passes over the Windward abbey, and the creatures in it make for the ropes of the sky-bridge to the Sunspire: someone has to clear the eye, or they tear it",
    "memory torn sky-bridge name": "The torn sky-bridge",
    "memory torn sky-bridge desc": "When nobody cleared the eye of the tempest, its creatures tore the sky-bridge, and for four days nobody could reach the Sunspire",

    "achievement cloudstrider name": "Cloudstrider",
    "achievement cloudstrider desc": "Charted every secret of Skyreach",
    "achievement cloudstrider title": "Cloudstrider",
    "achievement roc-slayer name": "Roc-slayer",
    "achievement roc-slayer desc": "Brought down the Thunder roc, the guardian of Skyreach",
    "achievement roc-slayer title": "Roc-slayer",
    "achievement windward friend name": "Friend of the Windward abbey",
    "achievement windward friend desc": "Reached 1000 reputation in Skyreach",
    "achievement windward friend title": "Windward friend",

    "craft windward workroom": "Work in the abbey's workroom",
    "sleep text guest cell": "Sleep in a guest cell of the abbey, with the wind-bells ringing outside the shutters",

    "spell windstep name": "Windstep",
    "spell windstep desc": "The wind holds you up instead of pushing you down: for half an hour, your footing holds in any gale, and you're a little lighter on your feet",

    "gryphon-master description": "A lean old rider with a face burnt brown by the wind, a coat of gryphon leather patched a hundred times, and a whistle on a cord around his neck that every gryphon on the ledge turns its head to",
    "gryphon-master hello": "Who are you?",
    "gryphon-master hello answ": "*[He doesn't look up from the saddle he's mending]* The master of this ledge, and of the riders, and of the beasts, which is the part that matters. You cleared the Eyrie. *[He nods]* The gryphons noticed. So did I",
    "gryphon-master flights": "Do your gryphons fly up to the floating isles?",
    "gryphon-master flights answ": "Every dawn, when the wind is at its calmest, up to the Windward abbey, and back down at dusk. *[He holds up a hand]* For adventurers the guild trusts with its best rank, and who pay: a gryphon is worth more than you are. And not when the tempest blows in August. Nothing flies in that",
    "gryphon-master stair": "Is there another way up?",
    "gryphon-master stair answ": "The Wind stair. *[He points at a line of stones floating up through the clouds, one above the other]* Half a day of jumping from one stone to the next with nothing under you. A climber can do it, or someone with a monk's balance. Here: put your weight on the balls of your feet, never on your heels",

    "wind-prior description": "A tall, thin monk in grey with a shaved head and a long white scarf that the wind never stops pulling at, who stands on the edge of the abbey's highest tower as calmly as on a floor",
    "wind-prior hello": "Who are you?",
    "wind-prior hello answ": "*[She bows, without stepping back from the edge]* The wind-prior of this abbey, which means the monks, the ropes and the bells are mine to keep. You came up the stair, or on a gryphon? Either way, welcome to the Windward abbey. Hold on to something",
    "wind-prior abbey": "Why build an abbey up here?",
    "wind-prior abbey answ": "To learn from the wind. *[She lets her scarf go, and it flies straight out]* Down there, you push against the world, and it pushes back. Up here, you learn to stand where you are and let it all blow past you. The first monks came up a thousand years ago. Some of us are still learning",
    "wind-prior gales": "How often do the gales blow?",
    "wind-prior gales answ": "Three times a day, for two hours and more, as regular as the bells: we ring them before each one. *[She shows you how she stands, knees soft, weight low]* A gale weighs on whoever fights it, and throws whoever can't hold on off their rock. Like this. Let the wind move you, a little, so it doesn't move you a lot",
    "wind-prior isles": "What are the other isles?",
    "wind-prior isles answ": "The drifting isles, all around us, where the kites and the rams live. Above them, the Storm crown, under a thundercloud that has never moved. And on the highest rock of all, the Sunspire, a tower of gold the builders of the isles left behind. *[She looks up at it]* Nobody knows who they were. We only know they never came back",
    "wind-prior tempest": "The tempest is here!",
    "wind-prior tempest answ": "*[She has to shout over the wind]* Yes! And its eye is over the abbey: still air, with everything the storm has carried up from the crown in it, and all of it making for the ropes of the sky-bridge! Go out into the eye and clear it, or they'll tear the bridge, and nobody will reach the Sunspire for days!",
    "wind-prior roc": "Something huge nests on the top of the Sunspire.",
    "wind-prior roc answ": "*[She closes her eyes]* The Thunder roc. Its wings are the gales of the isles: when it stirs, we ring the bells. It has nested on the Sunspire since before the abbey. *[She opens them]* Adventurers have climbed to it. Bring a footing the wind can't take, and the guild's best rank, or don't go",
    "wind-prior roc remember": "I know the way to the Sunspire, and what nests at its top.",
    "wind-prior roc remember answ": "*[She looks at you as though she's seen you before]* ...You stand on the edge like someone who's already been up there. *[She bows]* The crown, the sky-bridge, the tower and the nest: you know the way. I won't waste your time telling you",

    "storm-scribe description": "A small, bent monk with ink on her fingers and a copper wire twisted through her grey hair, who smells of rain and burnt paper and keeps the shutters of the library bolted",
    "storm-scribe hello": "Who are you?",
    "storm-scribe hello answ": "*[She looks at you over a book as big as a door]* The storm-scribe. I keep what the monks have learned of the storm's magic in a thousand years of being struck by it. *[A spark jumps from her hair to the book]* Don't touch anything copper",
    "storm-scribe library": "What is written in the library?",
    "storm-scribe library answ": "How the lightning chooses what it strikes. How the wind can be asked to blow and not told. *[She opens a book of slate leaves for you]* Read. The words move as you read them, as the wind does. It'll come easier to you, the magic of the storm, once you've read them",
    "storm-scribe windstep": "Could magic keep me on my feet in a gale?",
    "storm-scribe windstep answ": "*[She looks at you properly]* You're awakened, and you've called the lightning already, I can smell it on you. Good. Don't hold against the wind: ask it to hold you instead. *[She shows you, and floats a little off her stool]* Windstep. Half an hour, and the gale lifts you instead of throwing you",

    "balance-keeper description": "A wiry monk with bare feet hard as leather and arms held a little out from her sides, as though she's always on a rope, even on solid ground",
    "balance-keeper hello": "Who are you?",
    "balance-keeper hello answ": "*[She's standing on one foot on a railing over the void]* The balance-keeper. I teach the novices to walk the ropes, and to breathe the air up here, which is thinner than yours. Most of them fall, once. *[She smiles]* There's a net. Mostly",
    "balance-keeper ropes": "Could you teach me to walk the ropes?",
    "balance-keeper ropes answ": "*[She steps onto a rope between two towers as if it were a road]* Look at the end of it, never down. Let your arms float. When it sways, sway with it. *[She holds out a hand]* Come. Walk the ropes with the novices whenever you like: the wind is the best teacher there is",
    "balance-keeper breath": "How do the monks breathe up here?",
    "balance-keeper breath answ": "Slowly, and all the way down. *[She puts your hand on her belly]* Here, not here. The air is thin, so you take more of it, and less often. Your head will ache for a day or two. Then you'll forget the air was ever thicker",
    "balance-keeper balm": "What do the monks rub on their feet?",
    "balance-keeper balm answ": "Gale-grip balm. Skymoss holds on to the rocks in any wind, so we hold on with it. *[She gives you a jar]* Three handfuls of moss crushed into a phial of its own juice. An hour of it, and your feet won't leave the rock whatever the wind says",

    "featherwright description": "A round, cheerful monk covered in grey down from head to foot, with a needle in her mouth and a bundle of crackling feathers under each arm",
    "featherwright hello": "What do you sell?",
    "featherwright hello answ": "*[She spits out the needle to talk]* Feathers! Stormfeathers, the ones the gales bring, and moss, and the balm, and cloaks when I've finished one. Food we buy, at a terrible price, from the gryphon riders. *[She sneezes down everywhere]* Sorry. Occupational",
    "featherwright feathers": "Where do the stormfeathers come from?",
    "featherwright feathers answ": "From the roc, the old monks say, or the kites, or the storm itself: nobody's seen a bird drop one. The gales bring them, and leave them on the Stray isle with everything else they carry. *[She strokes one, and it crackles]* The wind can't take them out of your hand. That's what makes them good for cloaks",
    "featherwright weave": "How do you make a cloak of them?",
    "featherwright weave answ": "You weave them tight on a cloud ray's hide, quill over quill, six to a hand's width, like this. *[She shows you, very fast]* Eight lengths of the weave make a cloak, and in a stormfeather cloak the gales slide off you. Anyone with fingers as good as yours can do it",

    "board featherwright": "The featherwright's commissions",
    "board guild skyreach": "Adventurers' bounties at the abbey's gatehouse",

    "world event great tempest name": "The great tempest",
    "world event great tempest desc": "A tempest blows over Skyreach for two days without a pause, and the gryphons don't fly. Its eye passes over the Windward abbey, and the creatures in it make for the ropes of the sky-bridge to the Sunspire",
    "world event great tempest notice": "Every wind-bell of the isles rings at once, and doesn't stop. The sky over the floating rocks goes black from one side to the other",
    "world event great tempest witness": "You stand in the courtyard of the Windward abbey as the monks run to tie down the bells, and look up into the eye of the tempest, still and pale, with shapes moving in it towards the sky-bridge",
    "world event great tempest outcome held": "The sky-bridge held",
    "world event great tempest outcome held text": "The eye of the tempest was cleared before the creatures in it reached the ropes, and the sky-bridge held; the monks gave whoever cleared it stormfeather weave from the featherwright's own loom",
    "world event great tempest outcome torn": "The sky-bridge torn",
    "world event great tempest outcome torn text": "Nobody cleared the eye of the tempest, and the creatures in it tore the ropes of the sky-bridge: for four days, nobody can reach the Sunspire",
    "world event torn sky-bridge name": "The torn sky-bridge",
    "world event torn sky-bridge desc": "The creatures of the tempest's eye tore the sky-bridge to the Sunspire, and for four days the monks are mending it, and nobody can cross",
    "world event torn sky-bridge notice": "Where the sky-bridge to the Sunspire was, two ends of rope blow loose in the wind",
    "world event torn sky-bridge witness": "You help the monks haul up what's left of the sky-bridge, and find stormfeathers tangled in the torn ropes",

    "bestiary thunder roc memory note": "You've brought it down once, in another life. It strikes hardest just after a gale has passed, while its wings are still beating: stand firm then, and it tires",
};

const unwound_lands = {
    "region unwound lands name": "The Unwound lands",
    "region unwound lands desc": "Past the Hollow of ages, where the hours fray: a grey country stuck in one morning a thousand years long, around the ruined foundry where the hourglasses were cast, the cracked one at your belt among them. There's no day and no night there, and time runs backwards as often as forwards; the village of the Still hour lives the same hour again and again, and the Unwinder waits in the foundry's heart",

    "clock unwound lands": "The hour before noon",
    "limbo intro unwound": "Between two heartbeats, the sand in the cracked hourglass flows back, as it always has. You know why now: the crack runs back to the foundry, and to the thing that came out of it, and beating it didn't mend the glass. The hours of the world still leak through, and through you. The souls you gathered drift around the hourglass; some of them could be bound to you for good before you wake up again, and go on.",

    "memory charted unwound lands name": "The Unwound lands charted",
    "memory charted unwound lands desc": "You know every secret of the Unwound lands, from the last milestone on the frayed road to the founders' vault under the Still hour. When you come back, you'll find them again at once",
    "memory still hour name": "The Still hour",
    "memory still hour desc": "You walked into the village of the Still hour, whose people live the same hour again and again. They'll remember you in your next life, as they remember everything: it's the only thing in their hour that changes",
    "memory unwinder name": "The Unwinder",
    "memory unwinder desc": "In the cracked mould of the great hourglass, you beat the Unwinder, the thing that came out of the crack when the foundry broke. The crack is still there, and so is the loop: but you know why the sand flows back now. In any life, you can follow the frayed threads out of the Hollow of ages, and the old founder opens the foundry to you at once",
    "memory hour strikes name": "The hour strikes",
    "memory hour strikes desc": "On the 12th of November, the day the foundry broke, the great clock of the Still hour tries to strike noon, as it has once a year for a thousand years. Its glass is cracked: someone has to mend it with aeon glass beforehand, or it stays silent, and the hour is lost",
    "memory lost hour name": "The lost hour",
    "memory lost hour desc": "When the great clock stayed silent, the hour it should have struck was lost: for three days the dawn over the fields went out, and the hourglass-blower didn't know anyone",

    "achievement timekeeper name": "Timekeeper",
    "achievement timekeeper desc": "Charted every secret of the Unwound lands",
    "achievement timekeeper title": "Timekeeper",
    "achievement unwound name": "Unwound",
    "achievement unwound desc": "Beat the Unwinder, the guardian of the Unwound lands, in the heart of the Hourglass foundry",
    "achievement unwound title": "the Unwound",
    "achievement hour-friend name": "Friend of the Still hour",
    "achievement hour-friend desc": "Reached 1000 reputation in the Unwound lands",
    "achievement hour-friend title": "Hour-friend",

    "craft still hour glasshouse": "Work in the hourglass-blower's glasshouse",
    "sleep text unchanging inn": "Sleep at the Unchanging inn, in the same room, through the same night, as you did the last time and the time before",

    "spell rewind name": "Rewind",
    "spell rewind desc": "The last moments of the fight undo themselves: your wounds close as if they hadn't been dealt yet. Time in the Unwound lands bends further: there, it costs less and does more",

    "bell-keeper description": "A tiny old woman in a grey shawl, sitting under the bell of the great clock with a rope in her hands that she has never pulled, who looks at you as if she had seen you a hundred times",
    "bell-keeper hello": "Hello. Who are you?",
    "bell-keeper hello answ": "*[She smiles]* The bell-keeper. I keep the bell, and the bell keeps the hour, and the hour keeps us. You're new. *[She tilts her head]* No, you're not. You're new to us, but you're not new. There's sand on you that has run through the same glass more than once",
    "bell-keeper again": "You remember me?",
    "bell-keeper again answ": "*[She takes your hand in both of hers]* Of course. We all do. You walked in here once before, in another of your hours, and you were the only thing in ours that ever changed. We don't forget the things that change. Sit down. The baker will bring you the same loaf",
    "bell-keeper hour": "What happened to the time here?",
    "bell-keeper hour answ": "It stopped. Or it broke: the founders up at the foundry would have said broke. A thousand years ago, at the hour before noon, the great hourglass cracked, and the hour we were living leaked out of it and didn't go on. So we live it. The baker takes out his loaf, the child chases the dog, I sit under the bell. And then it's the hour before noon again",
    "bell-keeper village": "Doesn't it drive you mad, living the same hour?",
    "bell-keeper village answ": "*[She laughs, softly]* It did, for a century or two. Then you learn the hour. Every moment of it. You learn where the light falls and when the dog barks, and you find out there's more in one hour than anyone has time to see. *[She pats your hand]* You'll find that out too, I think, with your loops",
    "bell-keeper mirror": "How do you know I live my life again?",
    "bell-keeper mirror answ": "Because you look at things the way we do: the second time. You know where the blow is coming from before it comes, and you're a little sad about people you've only just met. *[She looks at the hourglass at your belt]* One of the foundry's. Cracked, like ours. You're a little village of the Still hour all by yourself, aren't you?",
    "bell-keeper strike": "The clock is about to strike?",
    "bell-keeper strike answ": "Today's the day the foundry broke. Every year, the great clock tries to strike noon, and every year its glass is cracked, and it can't. *[She holds up the rope]* If the clock-mender has mended it, I'll pull this, and we'll live an hour we've never lived. If not... *[She shrugs]* we lose it. The hour that should have come goes somewhere, and takes a little of us with it",

    "clock-mender description": "A woman with a jeweller's glass screwed into one eye and grease to the elbows, who has been taking the great clock apart and putting it back together for a thousand years, always the same hour",
    "clock-mender hello": "What are you working on?",
    "clock-mender hello answ": "The great clock, what else? *[She points up at the tower without looking]* It's the best clock anyone ever built. Its works are fine, its springs are fine. Its glass is cracked: the founders made it out of aeon glass, and nobody's made aeon glass since the foundry broke",
    "clock-mender clock": "Could the clock be mended?",
    "clock-mender clock answ": "With five aeon glasses and a steady hand, yes. *[She takes out the jeweller's glass and looks at you properly]* You've got a steady hand. If you can find the glass, or make it, set it into the works for me. Then, on the day it tries to strike, it'll strike. I'd like to hear that, once",
    "clock-mender glass": "How is aeon glass made?",
    "clock-mender glass answ": "Aeon sand, melted hot with potash, and the sand from the Hour's edge is the only sand that'll do. You can melt metal, I can tell from your hands; you can melt this. *[She draws you the furnace on a scrap of paper]* Keep it in the fire until it stops falling upwards",

    "old founder description": "A tall old woman in a leather apron burnt black, with an hourglass inside a circle tattooed on the back of each hand, who sits by the foundry gate and looks up at it as if she were waiting for it to open",
    "old founder hello": "Who are you?",
    "old founder hello answ": "The last of the founders, for what that's worth now. *[She nods at the gate]* That was the Hourglass foundry. We cast the hours there: the glasses the hours of the living run through, one for every life. I walked out of it the day it broke, and I've been sitting here ever since, at the hour before noon",
    "old founder foundry": "What happened to the foundry?",
    "old founder foundry answ": "We cast the great hourglass. The one that held the hours of everything, not of one life: of the world. It took us a hundred years. On the day we turned it over for the first time, it cracked from top to bottom, and the hours poured out. *[She looks at her hands]* What's still in there are the echoes of the founders who didn't walk out, the golems that carried our sand, and the hours that leaked. And at the bottom, in the mould, the thing that cracked it",
    "old founder hourglass": "Do you know this hourglass?",
    "old founder hourglass answ": "*[She takes it from you, gently, and turns it in the light]* One of ours. I'd know our glass anywhere. Small glasses went out into the world after the great one broke; this one has the crack in it, look, the same crack, running the same way. *[She gives it back]* That's why the sand in yours flows back. The great glass broke, and the small ones remember it",
    "old founder why": "Something is moving in the mould on the casting floor.",
    "old founder why answ": "*[She is silent for a long time]* The Unwinder. It came out of the crack when the great hourglass broke, and it's been unwinding the hours of the world ever since, slowly, through every cracked glass. Through yours. *[She looks at you]* Kill it, and maybe the hours stop leaking. Maybe not. I'd like to know, before the hour comes round again. Go down into the mould, if you've the rank and the stomach for it",
    "old founder after": "The Unwinder is dead.",
    "old founder after answ": "*[She looks at the gate, and then at the hourglass at your belt. The sand in it is still flowing back]* So it is. And the crack's still there. *[She laughs, a little]* Of course it is. Killing the thing that broke the glass doesn't mend the glass. But you know what it is now, and that's more than any of us knew. Go on living your hours, then. You're better at it than we were",
    "old founder unwinder remember": "I've been down in the mould before.",
    "old founder unwinder remember answ": "*[She looks at you, and then at your hourglass, and nods slowly]* Yes, you have. In another of your hours. You have the smell of the casting floor on you, that never comes off. *[She stands, and pushes the foundry gate open for you]* Go on in, then. You know the way, all the way down",

    "hourglass-blower description": "A round, cheerful woman with burn scars on her forearms and a long iron pipe over her shoulder, whose glasshouse behind the inn is the only place in the Still hour with a fire that never goes out",
    "hourglass-blower hello": "What do you make?",
    "hourglass-blower hello answ": "Hourglasses! For the village, so that everyone knows how much of the hour is left. *[She laughs]* It's always the same amount, of course. But people like to watch the sand. And I trade with whoever walks in off the frayed road, which isn't many",
    "hourglass-blower sand": "Where does the sand come from?",
    "hourglass-blower sand answ": "The Hour's edge. The hours that leaked out of the foundry settle out there as sand, and if you dig it you'll see it falls upwards when you let it go. *[She shows you a jar of it, tumbling slowly to the lid]* Good for glass, if you're patient. I'll buy what you dig, and sell you what I don't need",
    "hourglass-blower pendant": "Could you show me how to make one of your hourglasses?",
    "hourglass-blower pendant answ": "A pocket one, for you? *[She looks at your cracked one, and clicks her tongue]* Yes. You need one that doesn't crack. Two aeon glasses, a golem's heart for the turning, a little gold for the frame. *[She shows you]* Stop the sand with a thought, like so. You'll feel quicker for it",
    "hourglass-blower glasshouse": "Could I use your glasshouse?",
    "hourglass-blower glasshouse answ": "*[She grins]* The whole village says you're one of us now, so my furnace says so too. Help yourself: just don't let the fire go out. It hasn't in a thousand years, and I'd hate it to start now",
    "hourglass-blower furnace": "I know my way around a furnace. Could I use yours?",
    "hourglass-blower furnace answ": "*[She watches you handle the pipe for a moment, then hands it over]* So you do. Go on, then, use the glasshouse whenever you like. It's nice to have someone else to talk to while the glass cools",

    "time-scholar description": "A young-looking chronomancer in a robe embroidered with clock faces, all of them showing different hours, who came to the Still hour to study it two hundred years ago, and has been meaning to leave ever since",
    "time-scholar hello": "What are you studying here?",
    "time-scholar hello answ": "Broken time! The finest specimen in the world. *[She waves at everything]* Out there, time runs in one direction, more or less, and it's dreadfully hard to get a grip on it. In here, it's frayed: it runs back, and round, and stops. A chronomancer can do anything here. I came for a week",
    "time-scholar broken time": "What do you mean, a chronomancer can do anything here?",
    "time-scholar broken time answ": "Time is loose here, so it's easy to move. *[She snaps her fingers, and for a moment the dog across the square runs backwards]* See? Here, a spell of Chronomancy costs you half the mana, hits half again as hard, and lasts half again as long. Out there it's like pushing a cart uphill. Here, the cart wants to roll. That's why I've never managed to leave",
    "time-scholar rewind": "Could you teach me something of what you've learned?",
    "time-scholar rewind answ": "*[She looks at your hourglass, then at you]* You already know how to turn time back: you do it every life. Let me teach you to do it with a moment. When you're hurt, take back the last few heartbeats of the fight, and the wounds you took in them. *[She shows you]* It's called Rewind. It works anywhere, but it works best here",
    "time-scholar tonic": "Do you make anything else?",
    "time-scholar tonic answ": "Hourglass tonic, for the villagers who want their hour to last. Aeon sand, the dust of an hourmoth's wing, a phial. *[She writes it out for you]* It makes you a little quicker than the moment. You'll like it, I think: you're always in such a hurry, you loopers",

    "board hourglass-blower": "The hourglass-blower's commissions",
    "board guild unwound lands": "Adventurers' bounties at the Unchanging inn",

    "world event hour strikes name": "The hour strikes",
    "world event hour strikes desc": "Every year, on the day the foundry broke, the great clock of the Still hour tries to strike noon. If its glass has been mended, it strikes, and the village lives one new hour",
    "world event hour strikes notice": "Over the Still hour, the hands of the great clock tremble, and the whole village stops to look up at it",
    "world event hour strikes witness": "You stand in the square with the people of the Still hour and watch the great clock try to strike. The sand that falls from the tower is aeon sand, and they give you some",
    "world event hour strikes outcome struck": "The hour struck",
    "world event hour strikes outcome struck text": "The mended clock struck noon, and for one hour the people of the Still hour lived something new: the baker made a different loaf, the child caught the dog. They gave whoever mended the clock aeon glass and tonics, and they'll never forget it",
    "world event hour strikes outcome silent": "The clock stayed silent",
    "world event hour strikes outcome silent text": "Nobody mended the great clock's cracked glass, and it couldn't strike: the hour it should have struck is lost, and for three days the Still hour is greyer than ever",
    "world event lost hour name": "The lost hour",
    "world event lost hour desc": "The hour the great clock couldn't strike is lost, and it takes a little of the Still hour with it: for three days the dawn over the fields goes out, and the hourglass-blower doesn't know anyone",
    "world event lost hour notice": "Over the Fields of the last dawn, the light that has been breaking for a thousand years goes out",
    "world event lost hour witness": "You sit with the hourglass-blower, who doesn't know you, and help her sweep up the sand that fell out of every hourglass in the village when the hour was lost",

    "bestiary unwinder memory note": "You've beaten it once, in another life. Each time it rises, it has unwound a little more of its own hours: the second time it stands, it's slower to strike, but wraiths come out of its crack. Kill them first",
};

//hired workers (docs/workers.md)
const worker_texts = {
    "village reeve description": "A broad woman with ink on her fingers and mud on her boots, who keeps the village's tallies: who owes whom a day's work, whose field lies fallow, who has strong arms and nothing to do with them.",
    "village reeve hello": "Hello. They say you know who works where?",
    "village reeve hello answ": "I do. Half of it's in my ledger and the other half's in my head. *[She taps her temple]* If you've wood to cut or ore to dig and no time to do it yourself, I can find you hands. Village folk, mind: they know an axe from a sickle, but don't expect miracles.",
    "village reeve work": "How would it work?",
    "village reeve work answ": "You pick who you want from the ones I have this week, and you tell them where to go. They walk there, they work from dawn to dusk, and they pile what they find where they work it. You fetch it yourself. Nobody here will carry ore across the county for you. Don't send them anywhere you haven't been, they'll only get lost. And don't send a lad who's never held a pickaxe into a deep vein: they work at what they know.",
    "village reeve pay": "And what do they want for it?",
    "village reeve pay answ": "A fee to take them on, and then their due for each thing they find: half of what it's worth, more or less. Leave some coin with me and they'll take it from there as they go; I keep honest books. If the coin runs out they stop, and if it stays out three days they go home. Can't blame them.",

    "workers closed unwound lands": "nobody but a looper can walk where the hours are broken",
    "workers obstacle no activity": "there's nothing to gather there",
    "workers obstacle not for workers": "it takes the hero's own hands",
    "workers obstacle not open": "it isn't open now",
    "workers obstacle skill": "it isn't their trade",
    "workers obstacle level": "they aren't skilled enough",
    "workers obstacle crowded": "enough workers are there already",
    "workers obstacle homesick": "they won't work so far from home",
    "workers obstacle no garden": "you have no garden there",
    "workers obstacle garden hand": "only a gardener of grade E or above, who knows herbs, tends a garden",
    "workers obstacle garden taken": "someone already tends that garden",
    "workers trait strong_back": "strong back",
    "workers trait strong_back desc": "a little faster at every attempt",
    "workers trait keen_eyed": "keen-eyed",
    "workers trait keen_eyed desc": "finds rare things more often",
    "workers trait steady": "steady",
    "workers trait steady desc": "neither rain nor sand slows them",
    "workers trait night_owl": "night owl",
    "workers trait night_owl desc": "works from 18:00 to 6:00",
    "workers trait quick_learner": "quick learner",
    "workers trait quick_learner desc": "learns half again as fast",
    "workers trait thrifty": "thrifty",
    "workers trait thrifty desc": "asks a smaller share",
    "workers trait homesick": "homesick",
    "workers trait homesick desc": "asks a smaller share, but won't work outside their home region",
    "workers trait restless": "restless",
    "workers trait restless desc": "learns faster, but leaves after a single day without pay",
    "workers obstacle no way": "they can't find a way there",
    "workers obstacle toll": "the purse can't pay the tolls on the way",
    "workers obstacle slots": "you can't employ more workers",
    "workers obstacle fee": "you can't pay the fee",
    "workers obstacle hired": "they were hired already",

    "workers reason closed": "the work there is closed",
    "workers reason unpaid": "unpaid, the purse is empty",
    "workers reason no garden": "you no longer have that garden",
    "workers reason hazard": "the place is too dangerous for them now",
    "workers reason full": "the stockpile is full",

    "workers status walking": "walking",
    "workers status working": "working",
    "workers status resting": "resting until the shift",
    "workers status idle": "idle",
    "workers status unpaid": "unpaid",
    "workers status waiting": "waiting at their hall",
};

const english = {...dialogues, ...racial, ...ui, ...stats, ...skills, ...bio, ...misc_texts, ...locations, ...location_types, ...achievements,
                 ...kingsway, ...brinemouth, ...gullhaven, ...saltmarsh, ...stillpeak, ...duneveil, ...scattered_isles, ...frostmarch, ...gloamwood, ...mirefen, ...underdeep, ...cinder_reaches, ...skyreach, ...unwound_lands,
                 ...origin_texts, ...worker_texts};
//separation exists purely for easier management

const translations_for_verifier = { dialogues, racial, ui, stats, skills, bio, misc_texts, locations, location_types, achievements, kingsway, brinemouth, gullhaven, saltmarsh, stillpeak, duneveil, scattered_isles, frostmarch, gloamwood, mirefen, underdeep, cinder_reaches, skyreach, unwound_lands, origin_texts, worker_texts };
//kept separately so that it's also possible to check for accidental overwrites

export default english;

export { translations_for_verifier };