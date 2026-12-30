// Oldest first; add an entry and the page grows. body is the short story; the full text is full/<slug>.md.
export const entries = [
  {
    "slug": "archisketch",
    "kind": "Work",
    "title": "Archisketch, Growth R&D",
    "by": "Applied AI Engineer Intern",
    "start": "2024-09",
    "when": "Sep 2024 to Jan 2025",
    "line": "AI agents, recommendations and retrieval for an interior design company.",
    "body": [
      "Archisketch builds AI tools for interior design: finding furniture, searching floor plans, talking to customers. I joined its Growth R&D team in Seoul for five months, and most of what I worked on started from nothing.",
      "I built agents that recommend furniture, a search for floor plans, chatbots for customers, and a tool that sketches out who a customer might be. The product data was sparse and unstructured, so a lot of the work was giving it enough shape for an AI system to use.",
      "The furniture agent taught me the most. An early version took more than a minute to answer and cost over a dollar each time. By the end it took 10 to 18 seconds and cost between five and ten cents.",
      "Being fast wasn’t enough if the answer was wrong. People and language models both reviewed the results, and that is how I knew what to fix next. The agents reached 92% accuracy in choosing the right tool, and 86% satisfaction.",
      "I also presented the work to the CEO, the CTO and the senior developers, and wrote the documents the team needed to carry it on after I left."
    ],
    "link": ""
  },
  {
    "slug": "predicting-purchasing-intention",
    "kind": "Projects",
    "title": "Predicting Online Shoppers’ Purchasing Intention",
    "by": "Western University",
    "start": "2025-10",
    "when": "Oct 2025 to Nov 2025",
    "line": "Which of 12,330 shopping sessions end in a purchase, and why.",
    "body": [
      "Most people who visit an online shop leave without buying anything. In the data we used for this project at Western, 12,330 shopping sessions, only about 15% ended in a purchase. Could you tell which ones from the way people browsed?",
      "That small share makes it easy to fool yourself. A model that always answers “no purchase” would be right about 85% of the time and be no use to anyone. So we judged each model on how well it found the buyers, not only on how often it was right.",
      "We compared simple models that are easy to explain with more flexible ones that can pick up on combinations of behaviour. A random forest, which takes a vote among many decision trees, came out best overall.",
      "I cared as much about the why as the prediction. The strongest signals were how long someone spent on product pages, how quickly they left, and how long they stayed in total. Time spent looking at products said more than general wandering around the site.",
      "What stayed with me is that a prediction is only half of the answer. A shop can do much more with it once it knows which behaviour led there."
    ],
    "link": "https://github.com/wkdghdus/Predicting-Purchasing-Intention"
  },
  {
    "slug": "video-virality-predictor",
    "kind": "Projects",
    "title": "Video Virality Predictor",
    "by": "Western AI",
    "start": "2025-10",
    "when": "Oct 2025 to Mar 2026",
    "line": "Forecasts views for short videos from their picture, sound and words.",
    "body": [
      "Can you tell how many views a short video will get from the video itself? With Western AI, I worked on a system that looks at a YouTube Short’s picture, sound and words, and forecasts its views after 7 days and after 30.",
      "When I started on it, the project had a quiet problem. It compared videos of different ages. Five thousand views after an hour and five thousand after a month are very different results, but the model was being taught that they were the same.",
      "So I redesigned it around fixed dates. Every video was measured at the same age, and its picture, sound, words and view count were all tied to one identity so they couldn’t be mixed up. We collected around 50,000 Shorts along the way.",
      "Then we compared 24 combinations of models and settings. The best single model was not one of the neural networks, and blending four models together did a little better still.",
      "We turned it into a web app where you could upload a video and get a forecast, and showed it at the CUCAI conference with a paper we wrote together. The biggest gains came from asking the question properly, before any clever modelling."
    ],
    "link": "https://github.com/Western-Artificial-Intelligence/video-virality-predictor"
  },
  {
    "slug": "td-bank-ai-platform",
    "kind": "Work",
    "title": "TD Bank, AI Platform",
    "by": "Data Engineer Intern",
    "start": "2026-01",
    "when": "Jan 2026 to Apr 2026",
    "line": "How do you find a passage when you don’t know its exact words?",
    "body": [
      "I started at TD working on document search. Someone could ask a question in everyday language, and the answer might be buried in a policy written in very different terms. My work took me through both sides of that search, from the moment a document arrived to the moment someone needed it.",
      "The search relies on a model that turns text into numbers, so that a question and a passage with similar meanings end up close together. My main project was replacing that model with one developed inside the bank. It had to change on both sides at once: where documents are read in, a few thousand at a time, and where questions are answered.",
      "After each release I checked individual passages, then followed a whole batch through to the end. Together with other changes to the setup, the move raised retrieval accuracy from 95% to 98% and cut the computing capacity we reserved by almost half.",
      "That spring I also joined the TD × Google Gemini Hackathon. Our team built a prototype that read mortgage documents and pointed out where the income figures didn’t agree. We placed second out of 19 teams and were invited to present it to TD’s CIO and senior leaders."
    ],
    "link": ""
  },
  {
    "slug": "llm-from-scratch",
    "kind": "Projects",
    "title": "Building a GPT-Style LLM from Scratch",
    "by": "Personal Project",
    "start": "2026-03",
    "when": "Mar 2026 to Apr 2026",
    "line": "Tokenizer, embeddings and attention, written by hand in PyTorch.",
    "body": [
      "I had been building AI agents and kept running into the limits of the language models underneath them. I knew how to use the models. I didn’t really know what happened inside one before text became a prediction.",
      "So I set out to build the pieces myself, following Sebastian Raschka’s book, Build a Large Language Model (From Scratch). I began with the basics of how a network learns from its mistakes. Then I worked through how text is cut into small pieces, how those pieces become numbers, and how the model keeps track of their order.",
      "The part I most wanted to understand was attention, the way a model decides which earlier words matter to the one it is reading. I wrote it by hand first, then rebuilt it more cleanly. One small rule turned out to matter a great deal: the model must never be allowed to peek at the words that come next.",
      "I wrote about each stage on Medium, including what confused me.",
      "It isn’t a finished chatbot. The project covers the parts up to attention, and assembling them into a full model is the next step. But a language model is no longer a black box to me. I can follow a sentence from raw text all the way to what the model learns from it."
    ],
    "link": "https://github.com/wkdghdus/LLM"
  },
  {
    "slug": "deep-concept-model",
    "kind": "Projects",
    "title": "Deep Concept Model (DCM)",
    "by": "Independent Research Proposal",
    "start": "2026-03",
    "when": "Mar 2026 to now",
    "line": "A research proposal for machines that reason over concepts, not words.",
    "body": [
      "What if a machine didn’t have to reason in words?",
      "Today’s language models work by predicting the next piece of text. That makes them fluent, but it also ties their reasoning to language. Wittgenstein wrote that the limits of language are the limits of our world, and I began to wonder whether that was true for machines as well.",
      "Deep Concept Model is my research proposal for another route. It treats a concept as a precise object with a definition, something that can be combined with other concepts to make new ones. Each new concept is then checked. If it holds together, it joins a growing map of ideas and can be used to build the next.",
      "I chose mathematics as the place to start, and elementary number theory in particular. Its ideas are already built out of one another, and there are tools that can check whether a definition or a proof is sound.",
      "The hard part is not making new concepts. Combining ideas freely gives you far too many, and most of them are trivial. The proposal spends much of its time on how to find the few worth keeping.",
      "This is still a proposal, not a working system. The next step is a small prototype."
    ],
    "link": ""
  },
  {
    "slug": "collectlite",
    "kind": "Projects",
    "title": "CollectLite",
    "by": "Personal Project",
    "start": "2026-04",
    "when": "Apr 2026",
    "line": "A place for people to label data, disagree, and settle on an answer.",
    "body": [
      "To know whether an AI system gives good answers, someone has to decide what a good answer looks like. Usually that is several people, and they don’t always agree.",
      "CollectLite is a small platform I built around that disagreement. You upload a set of questions and the documents a search system found for them. People then label each document as relevant, partly relevant or not relevant.",
      "When enough of them agree, the label is settled. When they don’t, the example goes to a reviewer, who sees all the evidence and makes the final call. Only settled labels can be exported.",
      "A model can offer its own suggestion too, but I didn’t want it to become the answer by default. Its opinion is kept separately, next to what people said, so you can see where the two differ. Nothing gets overwritten: the original example, each person’s label, the model’s suggestion and the final decision are all kept.",
      "I built the whole thing, from the screens to the database, and kept it to one kind of labelling so that it could work from start to finish. It is a demonstration, not something ready for a large team. Building it showed me how much work goes into a label you can trust."
    ],
    "link": "https://github.com/wkdghdus/collect-lite"
  },
  {
    "slug": "td-bank-data-engineer",
    "kind": "Work",
    "title": "TD Bank, TD Data",
    "by": "Data Engineer Intern",
    "start": "2026-05",
    "when": "May 2026 to Aug 2026",
    "line": "When should a database query be stopped?",
    "body": [
      "A query could run for an hour without getting in anyone’s way. Another could hold up an entire team in minutes. That made the hardest part of my summer project deciding when to leave things alone. When the tool did step in, I wanted the person on call to be able to see why.",
      "So the tool watched the bank’s shared databases and looked for the queries causing trouble: the ones blocking other people, repeating the same work, or taking more than their share. Each database had its own limits, because what is normal for one could be a problem for another. Sometimes the right step was to alert someone. Sometimes it was to stop the query.",
      "Evidence was the other half of the job. By the time someone looked into a problem, the logs could already be gone. The tool saved what it saw while the query was still running, along with the rule it applied and what it did next.",
      "We estimated that it could cover more than 3,500 performance issues a month and save about 1,200 hours of support work.",
      "I also helped retire 15 analytics environments that were no longer needed. Most of that work was making sure nothing else still depended on them."
    ],
    "link": ""
  },
  {
    "slug": "nous",
    "kind": "Projects",
    "title": "Nous",
    "by": "Personal Project",
    "start": "2026-06",
    "when": "Jun 2026 to now",
    "line": "A private knowledge system that remembers where every idea came from.",
    "body": [
      "What would it take for a future AI to understand a person, and not just search their notes?",
      "Nous is my attempt to build what would have to come first. It is a private knowledge system that lives on my own computer and keeps my writing, images and projects as they were, before anything tries to interpret them.",
      "The worry behind it is simple. An AI that summarises its own summaries can slowly invent a person who doesn’t exist. A passing thought becomes a permanent fact, and after a while nobody can tell what I said from what a model guessed.",
      "So Nous keeps the two apart. Software can suggest a note or a connection, but the suggestion waits until I have reviewed it. Whatever is accepted still points back to where it came from. The reports and maps it makes can always be thrown away and built again.",
      "I expected the hard questions to be about AI. They turned out to be about trust. Who gets to say what is true about me? How do I correct something without erasing its history? How much should an assistant be allowed to read or change?",
      "I left the chatbot for later on purpose. The interfaces will come and go. I want the knowledge underneath to last, and to stay mine."
    ],
    "link": "https://github.com/wkdghdus/nous"
  },
  {
    "slug": "waypoint",
    "kind": "Projects",
    "title": "Waypoint",
    "by": "Personal Project",
    "start": "2026-08",
    "when": "Aug 2026 to now",
    "line": "Turns a learning goal into a plan that adapts as you go.",
    "body": [
      "Learning something on your own is rarely held back by a lack of material. The hard part is knowing what to do first, what to leave out, and what to do when life gets in the way of the plan.",
      "Waypoint starts with a goal in your own words, along with how much time you have and what you already know. It is designed to help you pick good resources that already exist, put them in a sensible order, and fit the work into the weeks you really have.",
      "Plans go wrong, so changing them is part of the design. When you fall behind or move faster than expected, Waypoint suggests a new version and shows you what would change. Nothing moves until you agree, and the work you have finished stays finished.",
      "I also didn’t want ticking a box to count as learning. Each milestone asks for something you can show, such as a working app or an explanation in your own words.",
      "AI helps to understand the goal and draft the plan. Dates, rules and changes are left to ordinary code that behaves the same way every time. Deciding where to draw that line has been the most interesting part.",
      "Waypoint is still being built. I’m starting with plans for technical skills that take between two and sixteen weeks."
    ],
    "link": "https://github.com/wkdghdus/waypoint"
  },
  {
    "slug": "td-bank-ai-platform-return",
    "kind": "Work",
    "title": "TD Bank, AI Platform",
    "by": "Data Engineer Intern",
    "start": "2026-09",
    "when": "Sep 2026 to Dec 2026",
    "line": "What happens when the report is missing?",
    "body": [
      "In September, I came back to a tool I’d built over the summer. It could finish its work and leave the support team with an empty report. How could they tell whether nothing needed attention or the report had gone missing? I spent the fall making it easier to tell the difference.",
      "I built a separate process that looks back over recent runs, notices when a report is missing or only half there, and fills it in. The original work never has to run again.",
      "One bug from that project has stayed with me. The run numbers had been stored as text, and in text 9999 comes after 13130, because the comparison starts with the first digit. The tool was sure that an old run was the latest one. Storing the numbers as numbers fixed it.",
      "The rest of the term was about the same question in other places. When something goes quiet, is it healthy, or has it stopped talking? I followed missing log messages back to where they got lost, and worked out where the support team could tell a failed job from one that had only been skipped.",
      "I also helped plan the team’s work and wrote down how to recover the reports, so that the next person wouldn’t have to work it out again."
    ],
    "link": ""
  }
];

// What is pressed into the paper under each year's drawing
export const places = {
  2024: ['Seongsu', 'Seoul, Korea'],
  2025: ['Western University', 'London, Canada'],
  2026: ['Downtown', 'Toronto, Canada'],
};
