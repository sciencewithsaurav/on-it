// Each week is one project. Its five steps happen on the five days:
// Monday a requirements session, Tuesday grooming, Wednesday sprint planning, Thursday documentation, Friday the demo.
const GUESTS = {
  rosa:  {n: 'Rosa',  d: 'Runs a shoe shop'},
  wei:   {n: 'Wei',   d: "Runs Halden Bank's call centre"},
  nadia: {n: 'Nadia', d: 'Returns manager at a furniture chain'},
  arjun: {n: 'Arjun', d: 'Runs an online spice shop in Jaipur'}
};
// The customer in the boss round. "read" tells Claude who is reading the message.
GUESTS.maya = {n: 'Maya', r: 'a customer', read: 'Maya, a customer of an online shop that uses an AI support chatbot called Pickle. The player is the product manager for Pickle. Maya is annoyed and knows nothing about how the company works'};
const STEPS = {
  mon: {n: 'Discover', cap: 'discover', t: 'Requirements session', d: 'Meet {g} and find out what the business really needs.'},
  tue: {n: 'Groom',    cap: 'groom',    t: 'Backlog grooming',     d: 'Work on one story with the scrum team until everyone guesses the same size.'},
  wed: {n: 'Plan',     cap: 'ready',    t: 'Backlog readiness',    d: 'Choose what goes into the sprint, and spot what is not ready.'},
  thu: {n: 'Docs',     cap: 'docs',     t: 'Product documentation', d: 'Write the page that explains the release.'},
  fri: {n: 'Demo',     cap: 'demo',     t: 'Demo day',             d: 'Show the work to the whole company.'}
};
// discover: three questions, each a choice of [a useful question, the answer, what you learn] or [a weak question, the answer]
//           then need: [the real need, the tempting wrong one]
// groom: three lines with three wordings each and their quality
// plan: [title, points, value 1 to 3, ready, note]; a sprint holds 20 points
// docs: [line, does this reader need it]
// demo: four moments, each with [what you do, effect on the room, reaction]
const PROJECTS = [
{n: 'Refunds people can trust', g: 'rosa', s: 'Pickle still gets 1 refund in 15 wrong. Pickle 2 has to fix that before it goes live on Friday.',
 discover: {open: 'I want Pickle to ask me before every refund.',
  ask: [[['What happened the last time one went wrong?', 'It paid back $180 instead of $18. I only found out from my bank.', 'Mistakes go unnoticed'], ['Would you like a red or a green button?', 'Oh! Green, I suppose?']],
        [['How many refunds do you handle in a day?', 'Sixty. On Mondays, a hundred.', 'There are too many to check by hand'], ['Would you use it every day?', 'Of course, dear. Probably. Maybe.']],
        [['What does a wrong refund cost you?', '$10 is fine. Anything above $100 really hurts.', 'Only the big mistakes hurt'], ["Isn't this on your dashboard already?", "There's a dashboard?"]]],
  need: ['Check only the refunds above $100', 'Check every single refund'],
  y: 'People ask for a feature. Ask what happened last time, how often, and what it cost, and you find the real need.'},
 groom: {l: [['Who is it for', [['A shop owner with 60 or more refunds a day', 2], ['Shop staff', 1], ['A user', 0]]],
             ['What they need', [["To see refunds above $100 before they're paid", 2], ['More control over refunds', 1], ['A better refund experience', 0]]],
             ['Done when', [['A $101 refund waits, a $99 refund goes through, and she is alerted within a minute', 2], ['Big refunds are held', 1], ['It works as expected', 0]]]]},
 plan: [['Hold refunds above $100', 8, 3, 1, 'Design done, tests written'], ['Alert the owner within a minute', 5, 3, 1, 'Design done, tests written'], ['Refund history page', 8, 2, 0, 'No design yet'], ['Fix the decimal point bug', 3, 3, 1, 'Cause found'], ['Dark mode', 5, 1, 1, 'Design done'], ['Auto-approve trusted customers', 8, 3, 0, 'Waiting for Legal'], ['Shorter refund message', 2, 2, 1, 'Wording agreed']],
 docs: {t: 'Release note for shop owners', l: [['Refunds above $100 now wait for your OK.', 1], ['We moved the refund service to a new event queue.', 0], ['You get an alert within a minute. Tap it to approve or stop the refund.', 1], ['This took the team three sprints and a lot of pizza.', 0], ['Smaller refunds are paid straight away, as before.', 1], ['Ticket numbers: PK-204, PK-219 and PK-231.', 0], ['To change the $100 limit, go to Settings, then Refunds.', 1]]},
 demo: [['The room is full. How do you open?', [["\"Last Tuesday, Rosa lost $162 on a pair of laces. Here's how that never happens again.\"", 25, 'Everyone looks up.'], ['"Here are the 11 tickets we closed this sprint."', -12, 'Somebody opens a laptop.'], ['"Quick agenda first, then some background."', -5, 'Theo checks his phone.']]],
        ['What do you show?', [["One refund, live, from the request to Rosa's tap.", 22, 'Omar leans in.'], ['The settings page, option by option.', -10, 'Mira looks at the clock.'], ['The diagram of how the systems connect.', -12, 'Only Kenji is smiling.']]],
        ['The screen freezes.', [["\"It's frozen. Here's the recording while Kenji restarts it.\"", 18, 'Nobody minds at all.'], ['"That\'s weird, it worked this morning!" Keep clicking.', -15, 'A long, quiet minute.'], ['Skip ahead and hope nobody noticed.', -8, 'Ada noticed. Everybody noticed.']]],
        ['How do you finish?', [['"One decision, please: do we start with 10 shops on Monday?"', 22, 'Mira: "Yes. Monday."'], ['"So, yeah. That\'s it. Any questions?"', -6, 'Silence. Chairs.'], ['"There\'s lots more to come, so watch this space!"', -4, 'Polite clapping.']]]]},

{n: 'Voice mode for Halden Bank', g: 'wei', s: 'Halden Bank wants Pickle to answer its phones. Nobody has agreed what that means yet.',
 discover: {open: 'Pickle must sound completely human on the phone.',
  ask: [[['What happened on your last few bad calls?', 'They hung up in the queue. They only wanted their balance.', 'Callers give up waiting'], ['Which accent should Pickle have?', 'Something calm. Like a pilot?']],
        [['What do people call about most?', 'Balances, lost cards, opening hours. Seven calls in ten.', 'Three simple questions fill the queue'], ["You'd want all nine languages, right?", "If you're offering, yes!"]],
        [['When must a person take over?', 'Fraud. Always.', 'Fraud needs a person'], ['How flexible is your budget?', 'How flexible is your price?']]],
  need: ['Answer the simple calls fast, and pass fraud to a person', 'Sound so human that nobody can tell'],
  y: 'The first request is rarely the real need. Ask about bad days, common cases and where a person has to step in.'},
 groom: {l: [['Who is it for', [['A caller who has just lost their bank card', 2], ['Callers', 1], ['Everyone who uses the bank', 0]]],
             ['What they need', [['To block the card by phone without queueing', 2], ['Help, quickly', 1], ['A delightful voice journey', 0]]],
             ['Done when', [['The card is blocked within 90 seconds, and a person takes over after two failed tries', 2], ['The card gets blocked', 1], ['Callers are happy with it', 0]]]]},
 plan: [['Block a lost card by voice', 8, 3, 1, 'Bank has signed off the script'], ['Pilot voice in nine accents', 8, 1, 1, 'Recordings ready'], ['Read out a balance', 5, 3, 1, 'Security check passed'], ['Loan advice by phone', 13, 3, 0, 'Waiting for the regulator'], ['Hand over to a person', 5, 3, 1, 'Design done, tests written'], ['Notice upset callers', 8, 3, 0, 'No test data yet'], ['Choose the hold music', 2, 1, 1, 'Songs picked']],
 docs: {t: 'Guide for call-centre staff', l: [['Our speech model has billions of parameters.', 0], ['Pickle answers first, and tells every caller it is an AI.', 1], ['It handles balances, lost cards and opening hours. Everything else comes to you.', 1], ['Voice mode is a game-changing leap for the industry.', 0], ['When a call reaches you, a summary is already on your screen.', 1], ['If Pickle gets something wrong, press the red flag on the call.', 1], ['Phase 3 may include loan advice, subject to review.', 0]]},
 demo: [['The room is full. How do you open?', [["\"Let's ring the bank and report a lost card. Theo, you're the caller.\"", 25, 'Theo already has his phone out.'], ['"First, some slides on the future of voice."', -10, 'Slide 1 of 32.'], ['"We built speech recognition, synthesis and routing."', -8, 'Kenji nods. Alone.']]],
        ['What do you show?', [['The whole call: card lost, card blocked, done in 70 seconds.', 22, 'Wei starts a timer. Then he smiles.'], ['The same sentence in nine accents.', -6, 'Funny once. There are eight more.'], ['The admin screen for call routing.', -10, 'Ines studies the ceiling.']]],
        ['Pickle mishears Theo and picks the wrong card.', [['"Good, watch this. After two tries, it hands over to a person."', 20, 'Wei: "That\'s what I came to see."'], ['"Theo, you need to speak more clearly."', -15, 'Theo has some very clear words for you.'], ['Hang up and say that the line was bad.', -12, 'The line was fine.']]],
        ['How do you finish?', [['"Wei, can we take 5% of your calls from Monday?"', 20, 'Wei: "Start with 3%." Deal.'], ['"We\'d love to hear your thoughts some time."', -4, 'Some time never comes.'], ['"So voice mode is basically finished!"', -10, 'Kenji chokes on his tea.']]]]},

{n: 'Returns by photo', g: 'nadia', s: 'Customers want to send a photo of a broken item and get their money back. Nobody knows how far to trust Pickle with that.',
 discover: {open: 'Can Pickle decide every return for us from a photo?',
  ask: [[['Can you show me how you do one today?', 'I compare the photo with the order, then write an email. Nine minutes each.', 'Each return takes nine minutes'], ['Would you like an AI badge on the page?', 'Is there a badge?']],
        [['Which ones are easy, and which are hard?', 'Broken glass is easy. "It\'s the wrong grey" is an argument.', 'Clear damage is easy to judge'], ['How big should the upload button be?', 'Big?']],
        [['What happens if you get one wrong?', 'If we refuse a fair claim, we lose that customer for good.', 'A wrong no is the costly mistake'], ["You'd trust the AI with all of it, yes?", 'You tell me. Would you?']]],
  need: ['Approve clear damage, and send doubtful photos to Nadia', 'Let Pickle accept or refuse everything alone'],
  y: 'Watch the work being done. Then ask which mistakes hurt most, because that decides what the AI may do alone.'},
 groom: {l: [['Who is it for', [['A customer whose table arrived broken', 2], ['A customer', 1], ['Our stakeholders', 0]]],
             ['What they need', [['To send one photo and hear back in the same chat', 2], ['An easier way to return things', 1], ['Next-generation photo AI', 0]]],
             ['Done when', [['Clear damage is approved in 30 seconds, and doubtful photos reach a person', 2], ['Most photos work', 1], ['The AI is accurate', 0]]]]},
 plan: [['Refuse returns automatically', 5, 2, 0, "Legal hasn't replied"], ['Upload a photo in the chat', 5, 3, 1, 'Design done, tests written'], ['Approve clear damage', 8, 3, 1, 'Tested on 500 photos'], ['Photo filters', 3, 1, 1, 'Design done'], ['Send doubtful cases to Nadia', 5, 3, 1, 'Nadia has agreed the steps'], ['Spot faked photos', 13, 3, 0, 'Nobody knows how yet'], ['Tell customers what happens next', 2, 2, 1, 'Wording agreed']],
 docs: {t: 'Help page for customers', l: [['Take one photo that shows the damage and send it in the chat.', 1], ['The model was trained on 500 labelled images.', 0], ['Clear damage is approved within 30 seconds.', 1], ["If we're not sure, a person checks it and writes to you within a day.", 1], ['Returns were our third-largest support cost last year.', 0], ['We delete your photo after 30 days.', 1], ['Thanks to Kenji, Ada and the whole returns squad!', 0]]},
 demo: [['The room is full. How do you open?', [["\"Ines, please break this plate. Thank you. Let's return it.\"", 25, 'The room is very, very awake.'], ['"Today: returns, the roadmap and some learnings."', -8, 'Learnings. Somebody sighs.'], ['"Our image model did well on the benchmark."', -10, 'Which benchmark? Nobody asks.']]],
        ['What do you show?', [['Photo sent, damage found, refund paid, all in one chat.', 22, 'Nadia: "That used to take me nine minutes."'], ['All 500 test photos as a slideshow.', -12, 'Photo 31. Another chair.'], ['The upload button in four sizes.', -8, "They're all fine."]]],
        ['Someone asks, "What if I send a photo of my cat?"', [['"Let\'s try it." Pickle isn\'t sure, so it goes to Nadia.', 20, 'The cat is now famous.'], ['"Real users wouldn\'t do that."', -15, 'Omar laughs for a full minute.'], ['"Good question. Let\'s take that offline."', -8, 'The cat stays on everyone\'s mind.']]],
        ['How do you finish?', [['"Can we switch it on for tables and chairs first?"', 22, 'Nadia: "Tables, yes. Today?"'], ['"Please send me your feedback by email."', -5, 'Nobody has ever done this.'], ['"And version two will do video!"', -8, 'Kenji puts his head on the desk.']]]]},

{n: 'Pickle learns Hindi', g: 'arjun', s: 'Shops in India want Pickle to speak Hindi. The first test went badly, and nobody agrees why.',
 discover: {open: 'Just translate everything into Hindi. Simple, no?',
  ask: [[['Can you show me a real customer message?', '"Mera order kab aayega?" Hindi, but in English letters.', 'Customers type Hindi in English letters'], ['Formal Hindi is best for business, right?', 'You sound like my school principal.']],
        [["What do they do when Pickle doesn't understand?", 'They phone me. At dinner. Every dinner.', 'Every failed chat becomes a phone call'], ['Should the buttons be in Hindi too?', 'Sure, why not?']],
        [['What do they ask about most?', '"Where is my order?" Half of all messages.', 'Order questions matter most'], ['How many languages would you like?', 'How many are free?']]],
  need: ['Answer order questions the way customers type them', 'Translate every screen into formal Hindi'],
  y: 'Ask to see real examples. What people actually type beats what anyone imagines.'},
 groom: {l: [['Who is it for', [['A customer in Jaipur who types Hindi in English letters', 2], ['Hindi speakers', 1], ['The Indian market', 0]]],
             ['What they need', [['To ask where an order is and get a reply in the same style', 2], ['To chat in Hindi', 1], ['To feel connected to the brand', 0]]],
             ['Done when', [['9 in 10 of 200 real order questions get the right answer', 2], ['The Hindi sounds natural', 1], ['Translation is complete', 0]]]]},
 plan: [['Voice replies in Hindi', 13, 2, 0, 'No recordings yet'], ['Understand "where is my order"', 8, 3, 1, '200 real examples collected'], ['Translate the admin pages', 8, 1, 1, 'Text is ready'], ["Reply in the customer's own style", 5, 3, 1, 'Checked by two native speakers'], ['Festival delivery dates', 3, 3, 0, "Courier hasn't sent them"], ['Read Hindi dates and numbers', 5, 3, 1, 'Tests written'], ["Hand over to the shop's team", 2, 2, 1, 'Phone numbers set up']],
 docs: {t: 'Guide for shops in India', l: [['Pickle now understands Hindi, including Hindi typed in English letters.', 1], ['We tuned the tokeniser for two writing systems.', 0], ['It answers questions about orders. Other questions go to your team.', 1], ['India is a key growth region in our three-year strategy.', 0], ['Switch it on under Settings, then Languages.', 1], ['Marathi, Tamil and Bengali are being discussed internally.', 0], ["Seen a strange reply? Tap the flag, and we'll fix it within two days.", 1]]},
 demo: [['The room is full. How do you open?', [["\"This is a real message from Arjun's shop. Last month, Pickle answered it with a recipe.\"", 25, 'Laughter. Then full attention.'], ['"India has many languages and a rich culture."', -10, 'Ada looks at you. Kindly.'], ['"We improved accuracy by several points."', -6, 'Points of what?']]],
        ['What do you show?', [['Arjun types live, the way his customers do, and Pickle keeps up.', 22, "He tries three more. He can't stop."], ['A spreadsheet with 200 test questions.', -12, 'Row 14. Row 15.'], ['The new language menu.', -8, "It's a menu."]]],
        ['Pickle answers one question with something very odd.', [["\"That's wrong. One tap on the flag, and it's on Ada's list. Like this.\"", 20, 'Arjun: "So I can teach it?"'], ['"Nobody would really ask that."', -14, "Arjun's aunt asks that weekly."], ['Scroll past it quickly.', -10, 'Omar saw it. Omar always sees it.']]],
        ['How do you finish?', [['"Can we go live with 20 shops before Diwali?"', 22, 'Arjun: "Make it 21. My cousin."'], ['"That\'s Hindi. Any questions, just shout."', -5, 'Nobody shouts.'], ['"Next stop, all ten languages!"', -9, 'Theo has already told a client.']]]]}
];
