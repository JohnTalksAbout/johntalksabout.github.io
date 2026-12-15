const CATS = {
  why:         "Why leave",
  people:      "Family and people",
  mindset:     "Age, stage and mindset",
  money:       "Money readiness",
  expectations:"Expectations and the hard questions"
};

/* ---- Question bank: 12 per category ----
   Each option [text, score]. Authored order is irrelevant;
   options are shuffled per question at draw time. */
const BANK = [

  /* ================= WHY LEAVE ================= */
  {c:"why", q:"If your home country suddenly got cheaper, calmer and better run tomorrow, would you still want to go?", o:[
    ["Yes. Even on a good day the ceiling felt too low",3],
    ["Probably not, and that tells me something honest",2],
    ["I genuinely do not know, I have never asked it that way",1],
    ["No idea, I try not to poke at it",0]]},
  {c:"why", q:"Be honest. Are you running toward a life, or away from this one?", o:[
    ["Toward something specific I can actually describe",3],
    ["A bit of both, and I have started untangling which is which",2],
    ["Away, mostly. And I know the patterns can follow me",1],
    ["Away. I have not thought past the getting out part",0]]},
  {c:"why", q:"Why now, specifically?", o:[
    ["Something concrete changed and I can name it",3],
    ["It has built for years and I finally looked at it properly",2],
    ["The idea just will not leave me alone",1],
    ["I saw it online and it looked like the answer",0]]},
  {c:"why", q:"If someone asked you straight why you want to leave, what would you say?", o:[
    ["A clear answer I have said out loud before",3],
    ["The easy version. The real one is more complicated",2],
    ["Something vague about a better life",1],
    ["I would struggle to put it into words",1]]},
  {c:"why", q:"Have you worked out what you are actually running from?", o:[
    ["Yes, and I have checked it is not something that follows me anywhere",3],
    ["I know what it is. I am not sure leaving fixes it",2],
    ["There is nothing I am running from, this is purely a pull, and I have tested that",2],
    ["I would rather not look at that too closely",0]]},
  {c:"why", q:"Is leaving the goal itself, or a means to something else?", o:[
    ["A means, and I know what the something else is",3],
    ["I have muddled the two together until now",2],
    ["The goal itself. Getting out is the point",1],
    ["Not thought about it that way",1]]},
  {c:"why", q:"Have you tested whether you could get what you want without leaving?", o:[
    ["Yes, and leaving is genuinely the better route",3],
    ["No, but that is a fair question I should sit with",2],
    ["I do not want to. I want the leaving part",1],
    ["Had not crossed my mind",0]]},
  {c:"why", q:"What does a fresh start actually mean to you, in plain words?", o:[
    ["A specific change I can describe without the phrase fresh start",3],
    ["I use the phrase more than I have defined it, and I know that",2],
    ["Less of what I have got now",1],
    ["Freedom, mostly",1]]},
  {c:"why", q:"Does the itch to leave go away when life is going fine?", o:[
    ["No. It is there on the good days too, which is the clue",3],
    ["It quietens, but it never fully goes",2],
    ["Mostly it is a bad-week feeling, and I am honest about that",2],
    ["Never thought to watch for that",1]]},
  {c:"why", q:"Is this about your home country changing, or you being worn down?", o:[
    ["I have separated the two and I know which is which",3],
    ["Both, and I have stopped pretending it is all one or the other",2],
    ["All the country, none of me",1],
    ["I have not pulled those apart",1]]},
  {c:"why", q:"How long has this been a real thought, not a passing one?", o:[
    ["Long enough that I have acted on parts of it",3],
    ["A while, and it has only got clearer",2],
    ["Recent, and I am still feeling it out",1],
    ["It comes and goes with my mood",1]]},
  {c:"why", q:"When you picture the life you are going to, how detailed is the picture?", o:[
    ["Detailed. Right down to ordinary days",3],
    ["Clearer than it was. Still some blanks I am filling",2],
    ["Sunny and vague",1],
    ["Honestly, just a feeling, not a picture",0]]},

  /* ================= FAMILY AND PEOPLE ================= */
  {c:"people", q:"The person you would go with. Do they want this as much as you do?", o:[
    ["We have talked it right through. We are aligned",3],
    ["I am going solo, no one to bring along",3],
    ["They are willing. I am the one driving it",2],
    ["I think so. We have not gone deep on it yet",1]]},
  {c:"people", q:"When people say you can always come back if it does not work, what goes through your head?", o:[
    ["I take the kindness, but my head is set on not needing to",3],
    ["It is reassuring, and I have quietly planned for that option",2],
    ["It is a comfort I lean on more than I should",1],
    ["I have not let myself think about coming back at all",1]]},
  {c:"people", q:"Elderly parents. Have you got an honest answer for that one?", o:[
    ["Yes, we have talked it through as a family",3],
    ["A rough plan, and I know it is imperfect",2],
    ["It is the bit I keep avoiding",0],
    ["Not relevant to me",3]]},
  {c:"people", q:"If you have kids or grandkids, where do they sit in this?", o:[
    ["Front and centre. I have worked out the visits and the cost",3],
    ["I have thought about it and made my peace with the distance",2],
    ["I push that thought away when it comes",0],
    ["Does not apply to me",3]]},
  {c:"people", q:"Have you told the people closest to you the real version of your plan?", o:[
    ["Yes. The honest one, not the polished one",3],
    ["A couple of people know the full picture",2],
    ["They know the polished version. The rest is still mine",1],
    ["Nobody knows how serious I am",1]]},
  {c:"people", q:"Who would you miss most, and have you let yourself feel it?", o:[
    ["Yes. I know exactly who, and I have sat with it",3],
    ["I have an idea, but I keep it at arm's length",2],
    ["Honestly nobody, and that is part of why I am going",2],
    ["I will deal with it when it happens",0]]},
  {c:"people", q:"Is anyone quietly relying on you staying put?", o:[
    ["I have checked, and had the conversation",3],
    ["Possibly, and I owe them that conversation",2],
    ["No, I am clear on that",3],
    ["I would rather not open that up",0]]},
  {c:"people", q:"How have you handled the people who think you are mad for this?", o:[
    ["I hear them out, and it is my life to live",3],
    ["It stings, but it has not moved me off it",2],
    ["I avoid the subject with them",1],
    ["Their reaction makes me doubt the whole thing",1]]},
  {c:"people", q:"What happens to the friendships you have spent decades building?", o:[
    ["I have accepted most will fade, and I am at peace with that",3],
    ["I tell myself we will stay close. Deep down I am not certain",2],
    ["I will make new ones, I have done it before",2],
    ["Had not factored that in",0]]},
  {c:"people", q:"If your partner is the unsure one, how are you handling it?", o:[
    ["Open conversation and a real trial run before anything is fixed",3],
    ["No partner in this, the decision is mine alone",3],
    ["We are talking, slowly. No pressure either way",2],
    ["I am hoping they catch up to where I am",1]]},
  {c:"people", q:"Who actually depends on you that you would be moving away from?", o:[
    ["I have listed them and thought each one through",3],
    ["One or two I worry about, and I have sat with it",2],
    ["Nobody really, and I have genuinely checked that",3],
    ["I try not to think about that part",0]]},
  {c:"people", q:"Have you done a real trial run, alone or together, or just talked about it?", o:[
    ["A proper long stay, not a holiday, so I know the reality",3],
    ["A holiday or two, which I know is not the same thing",2],
    ["All talk so far, the trip is the next step",1],
    ["No, I am going straight for it",0]]},

  /* ================= AGE, STAGE AND MINDSET ================= */
  {c:"mindset", q:"What is your biggest fear about this, said plainly?", o:[
    ["I can name it in one sentence",3],
    ["A few, and I have looked at each one square on",3],
    ["I feel it but I cannot quite put words to it",1],
    ["I do not let myself dwell on fears",0]]},
  {c:"mindset", q:"What part of yourself are you hoping changes when you land?", o:[
    ["None. I know I take myself with me, and I have made peace with that",3],
    ["One or two things, realistically",2],
    ["Quite a lot, if I am honest",1],
    ["I expect to feel like a completely different person",0]]},
  {c:"mindset", q:"Have you lived abroad before, even briefly?", o:[
    ["Yes, so I know what the reality actually feels like",3],
    ["Long stays, which I know is not the full picture",2],
    ["No, and I am honest that I am guessing",2],
    ["No, but how hard can it be",0]]},
  {c:"mindset", q:"How do you actually handle things not going to plan?", o:[
    ["I have been tested and I know how I respond",3],
    ["Reasonably, with some honest exceptions",2],
    ["Not brilliantly, and I know that about myself",2],
    ["Fine. Nothing really throws me",1]]},
  {c:"mindset", q:"At your age and stage, what is the cost of getting this wrong?", o:[
    ["I have worked out what wrong looks like and whether I would recover",3],
    ["I have thought about it loosely",1],
    ["Low for me, and I have checked that is actually true",2],
    ["I prefer to stay positive about it",0]]},
  {c:"mindset", q:"Are you adaptable, honestly, or do you just like to think you are?", o:[
    ["I have got real evidence that I adapt",3],
    ["I am set in my ways, and I am reckoning with that",2],
    ["I would like to think so. The evidence is thin",1],
    ["Very. I am sure of it",1]]},
  {c:"mindset", q:"When you imagine a hard day out there, what do you picture?", o:[
    ["Something specific and realistic",3],
    ["I have had hard days abroad already, so I know",2],
    ["Vaguely. I keep it sunny in my head",1],
    ["I have not pictured a hard day at all",0]]},
  {c:"mindset", q:"Is this a decision or a daydream right now?", o:[
    ["A decision, with a date or a trigger",3],
    ["Becoming a decision. I am doing the work",2],
    ["A daydream I enjoy, and I will admit that",2],
    ["Somewhere in between, and I have not pinned it down",1]]},
  {c:"mindset", q:"There is no perfect age for this. Have you made peace with yours?", o:[
    ["Yes. The urgency is part of why I am doing it now",3],
    ["Mostly. Some days it feels late, some days right",2],
    ["I worry I have left it too long",1],
    ["I use my age as the reason not to look properly",0]]},
  {c:"mindset", q:"How long have you been researching without anything actually moving?", o:[
    ["Not long. Research turned into action quickly",3],
    ["A while, and I can feel it tipping into avoidance",2],
    ["Years. Though I tell myself it is diligence",1],
    ["I research constantly and book nothing",0]]},
  {c:"mindset", q:"Your habits with money, work, drink, whatever it is. Does a move fix that, or does it come with you?", o:[
    ["It comes with me. I am working on it here first",3],
    ["A move helps, but I know it is not a cure",2],
    ["A fresh start will sort most of it",1],
    ["Everything will be different once I am there",0]]},
  {c:"mindset", q:"Do you treat this as permanent, or as something you can adjust?", o:[
    ["An experiment I can change. That takes the fear out of it",3],
    ["Mostly open, with a rough direction",2],
    ["All or nothing. It has to work",1],
    ["I have not framed it either way",1]]},

  /* ================= MONEY READINESS ================= */
  {c:"money", q:"Could you say your savings number out loud right now, to the pound?", o:[
    ["Yes, and I have built a plan around it",3],
    ["Yes, but I have not turned it into a plan yet",2],
    ["Roughly. Within a bit",1],
    ["I would rather not. Even to myself",0]]},
  {c:"money", q:"Do you know your number, the monthly figure you would actually need?", o:[
    ["Yes, to the pound, and I have tracked it",3],
    ["Roughly, within a hundred or so",2],
    ["A ballpark I have never written down",1],
    ["No, and that is the honest answer",1]]},
  {c:"money", q:"Have you tracked what you really spend, not what you think you spend?", o:[
    ["Yes, for months, so I know the real figure",3],
    ["I started, and it was a wake-up call",2],
    ["I assume I know. I have not checked",1],
    ["I avoid looking at it",0]]},
  {c:"money", q:"If your income dropped by half for six months, what happens?", o:[
    ["I have modelled it and I would be fine",3],
    ["I would be stretched, but I know exactly how stretched",2],
    ["I have not run that scenario",1],
    ["I assume it would be fine",0]]},
  {c:"money", q:"Where is the income coming from once the salary stops?", o:[
    ["A specific plan I have tested",3],
    ["Savings will carry me, and I have checked for how long",3],
    ["A plan I believe in but have not proven",2],
    ["I will work it out when I get there",0]]},
  {c:"money", q:"Have you got a runway number, and do you know what eats it fastest?", o:[
    ["Yes to both",3],
    ["I know the runway, not the leaks",2],
    ["I have heard the word, not done the sum",1],
    ["No",1]]},
  {c:"money", q:"I will figure the money out somehow. How close is that to your actual plan?", o:[
    ["Nowhere near. I have done the maths",3],
    ["Nothing to figure out. I am sorted, and I know the figure",3],
    ["A bit too close, and you have just caught me",2],
    ["That is more or less the plan, yes",0]]},
  {c:"money", q:"What is your plan if the markets or your income have a bad year?", o:[
    ["A written plan I could action tomorrow",3],
    ["I keep enough back that a bad year will not sink me, and I know the figure",3],
    ["A rough idea I have thought through",2],
    ["I will cross that bridge when it comes",0]]},
  {c:"money", q:"Have you built a buffer, or are you counting on everything going right?", o:[
    ["A real buffer, sized for things going wrong",3],
    ["A small one. I know it is thinner than it should be",2],
    ["I am banking on it mostly going to plan",1],
    ["No buffer. I will manage",0]]},
  {c:"money", q:"Are you planning the whole thing around income that does not exist yet?", o:[
    ["No. The plan stands up on money I already have or earn",3],
    ["Partly. I have a fallback if the new income is slow",2],
    ["Mostly future income, and I am hopeful",1],
    ["Yes. The dream is the plan",0]]},
  {c:"money", q:"Do you know roughly what daily life actually costs where you are going?", o:[
    ["Yes, I have built a real monthly figure from real prices",3],
    ["A decent estimate I have sense-checked",2],
    ["A rough idea from videos",1],
    ["No, I will find out when I land",0]]},
  {c:"money", q:"Have you separated the fantasy budget from the real one?", o:[
    ["Yes. The real number is higher than the thumbnails and I planned for that",3],
    ["Getting there. I have stopped believing the cheapest version",2],
    ["I am still half-hoping the cheap version is true",1],
    ["I am working off the cheap version",0]]},

  /* ================= EXPECTATIONS AND THE HARD QUESTIONS ================= */
  {c:"expectations", q:"Picture an ordinary Tuesday out there. Not a holiday Tuesday. What do you see?", o:[
    ["Something specific and fairly dull, which is the point",3],
    ["I have thought past the postcard version, mostly",2],
    ["Beaches, if I am honest",0],
    ["I have not got that far yet",1]]},
  {c:"expectations", q:"Have you reckoned with the loneliness that can come with it?", o:[
    ["Yes, and I know how I would handle it",3],
    ["I have felt it before, so I know it is real",2],
    ["I have at least acknowledged it exists",2],
    ["I assume I will be too busy enjoying it",0]]},
  {c:"expectations", q:"What will you miss that you cannot replace out there?", o:[
    ["I have named it and accepted it",3],
    ["A few things, I have half thought about them",2],
    ["Nothing, I am sure",1],
    ["I have not let myself go there",0]]},
  {c:"expectations", q:"Are you ready, or do you just like the idea of being ready?", o:[
    ["Ready, and I can show you why",3],
    ["I like the idea, and I am honest that is where I am",2],
    ["I think I am ready",1],
    ["I do not want to examine that question",0]]},
  {c:"expectations", q:"What is the thing about this you are quietly not looking forward to?", o:[
    ["I can name it without flinching",3],
    ["I have named it and planned around it",3],
    ["There is something. I keep it vague",1],
    ["Nothing. It is all upside",0]]},
  {c:"expectations", q:"If it does not work out, what is your honest plan B?", o:[
    ["A real one I could execute",3],
    ["Come home, and I have checked I could afford to",2],
    ["A loose one. Better than nothing",2],
    ["Failure is not an option I entertain",0]]},
  {c:"expectations", q:"Have you spoken to anyone who has actually done it, warts and all?", o:[
    ["Yes, more than one, and I asked the hard questions",3],
    ["One person, properly",2],
    ["Only watched it online",1],
    ["No",1]]},
  {c:"expectations", q:"What are you expecting this move to fix that it might not?", o:[
    ["I know its limits. It will not fix everything",3],
    ["I have a sense some things will not change",2],
    ["I am expecting it to fix quite a lot",1],
    ["I have not separated what it can and cannot do",1]]},
  {c:"expectations", q:"Have you pictured the admin, the visa runs and the dull bits, or just the good stuff?", o:[
    ["Both. I know the boring side is most of it",3],
    ["I have glanced at the admin side",2],
    ["Mostly the good stuff, I will admit",1],
    ["Just the good stuff",0]]},
  {c:"expectations", q:"When the novelty wears off around month six, what is left?", o:[
    ["A life I have actually designed for the long haul",3],
    ["A rough idea of the routine I want",2],
    ["I assume it will sort itself out",1],
    ["Not thought past the exciting part",0]]},
  {c:"expectations", q:"Do you expect to feel free, or have you thought about what you will do with the freedom?", o:[
    ["I know what the freedom is for. I have plans for the time",3],
    ["Some idea, still taking shape",2],
    ["Mostly I just want the feeling of it",1],
    ["Freedom is the whole point, I have not thought past it",0]]},
  {c:"expectations", q:"Have you let yourself imagine it going wrong, not just going well?", o:[
    ["Yes, in detail, and I am still going",3],
    ["A little. Enough to have a fallback",2],
    ["I keep the picture positive on purpose",1],
    ["No. Imagining it wrong feels like inviting it",0]]}

];
