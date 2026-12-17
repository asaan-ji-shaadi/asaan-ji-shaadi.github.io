/* Sarkaar & Madam: endless lines. Everything here is English only.
   "sarkaar" = written by Sarkaar to Madam. "shereen" = written by Madam to Sarkaar. */
(function () {
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  /* ---------------- hearts (the miss-you message) ---------------- */
  var H = {
    sarkaar: {
      greet: ['Madam', 'My Madam', 'Hey Madam', 'My love', 'Beautiful', 'Princess', 'My niqab queen', 'Sweetheart',
        'My favourite human', 'Pretty lady', 'My purple princess', 'Wifey', 'My heart', 'Gorgeous', 'Mrs. Sarkaar'],
      stmt: [
        'I miss you more than I can explain', 'you have been on my mind all day', 'I just wanted to remind you that I love you',
        'my heart is doing that thing again where it misses you', 'every minute without you feels like an hour',
        'I keep smiling at my screen because of you', "I'd trade this whole shift for five minutes with you",
        'you are the best part of my day, every day', 'I miss your voice already', 'I miss your laugh so much',
        "I'm counting down until I see you again", "nothing feels right when you're not around",
        'I just thought of you and forgot what I was doing', 'you make even boring days feel special',
        'my favourite notification is anything from you', "I'm sending you a hug through this phone",
        'I love you a little more than I did this morning', "you crossed my mind, and now you won't leave",
        'I miss annoying you', 'I miss the way you look at me', 'I wish I could hold your hand right now',
        'you are my peace in a noisy world', 'I fall for you again every single day',
        "I'm the luckiest man alive, and it's because of you", 'home is wherever you are',
        'I need my daily dose of you', "I'm thinking about you instead of working, again",
        'your Sarkaar is officially missing his Madam', 'I would pick you in every lifetime', 'you are my favourite thought',
        'I miss you like crazy', 'today feels incomplete without you', 'I just want to hear you laugh',
        'you are the answer to my prayers', 'my heart smiles every time I think of you',
        'distance means nothing when you mean everything', "I'm counting the hours until I'm next to you",
        'I love you more than chai, and that is saying a lot', 'you are prettier than every sunset I have ever seen',
        'I married my best friend and I still cannot believe it', 'my world is calmer with you in it',
        'I have a hundred things to do and I am thinking about you instead', 'you still give me butterflies',
        'you are my favourite place to be', 'I could look at you all day and never get bored',
        'life with you is my favourite adventure', 'you make my heart feel at home', 'I am proud to call you mine',
        'you deserve all the love in the world, and I will try to give it', 'I miss our little talks',
        'I miss your silly jokes', 'I keep replaying your smile in my head', 'I love being your Sarkaar'
      ],
      extra: [
        'Come back to me soon.', 'Save me a hug.', 'Text me when you see this.', "Smile, it's from me.",
        "Don't forget to eat something.", 'Drink some water for me.', 'I owe you a hundred hugs.', "Call me when you're free.",
        'Tonight, you get the bigger blanket.', "I'm all yours.", 'Be mine forever, okay?', "That's all. Just love.",
        'No reason. Just because.', 'Hurry up and miss me back.', 'Your turn to miss me.', 'Think of me for a second.',
        'Rest a little, you deserve it.', "You're doing amazing.", "I'll make it up to you with ice cream.",
        'This heart is yours, keep it.', 'Sending kisses your way.', 'Keep smiling, it suits you.',
        "I can't wait to see you.", 'Wear something purple today.', 'You are my favourite everything.',
        'Have the best day, Madam.', 'Remember who loves you most.', 'One more hug is waiting for you.'
      ],
      sign: [' ~ your Sarkaar', ' ~ Sarkaar', '', ' ~ yours, always', ' ~ your husband'],
      curated: [
        'I miss you, Madam 💜 ~ your Sarkaar', 'Madam, your Sarkaar is missing you 👑💜',
        'Just thought of you and smiled like an idiot. Miss you 💜', 'Work is on, but my heart is with you 💼💜',
        'Niqab queen, your Sarkaar misses you 👑💜', 'Player 1 is lonely without Player 2 🎮💜',
        'Missing you so much even Deadpool would stop joking 💜', 'Purple is your colour, and you are my favourite person 💜',
        'Counting the minutes until I see you again 💜', 'You crossed my mind. Again. As usual 💜',
        'My favourite place is wherever you are 💜', 'Batman has nothing on how much I miss you 🦇💜',
        'If missing you was a job, I would be employee of the month 🏆💜', 'Loading hug... 99%... please come back to complete it 🫶',
        'Breaking news: Sarkaar misses Madam. More updates every five minutes 📰💜',
        'My heart just sent you a notification: it misses you 💌', 'Roses are red, purple is better, I miss you, Madam 💜',
        'I checked, and yes, I still love you more than yesterday ✨', 'Warning: extremely high levels of missing you detected 🚨💜',
        'Your Sarkaar requests one (1) smile, delivered immediately 😊💜', 'Plot twist: I miss you even when you are in the next room 🙈',
        'I would pause any game for you. Any game. That is true love 🎮💜', 'You + me + chai = my favourite evening ☕💜',
        'The Wi-Fi is strong, but my connection to you is stronger 📶💜', 'If you were a jhumka, I would never take you off 💜',
        'Sending you one hug, two kisses, and all of my heart 💌', 'Madam, permission to miss you a little extra today? 🥺',
        'Even my night shift knows I miss you 🌙💜', 'Quick reminder from your Sarkaar: you are loved, endlessly 💜',
        'I miss you in every language, but mostly in this one 💜'
      ]
    },
    shereen: {
      greet: ['Sarkaar', 'My Sarkaar', 'Hey Sarkaar', 'My love', 'Handsome', 'Hubby', 'Player 1', 'Sweetheart',
        'My favourite human', 'Mr. Sarkaar', 'My heart', 'My hero', 'My king', 'Husband'],
      stmt: [
        'I miss you more than I can explain', 'you have been on my mind all day', 'I just wanted to remind you that I love you',
        'my heart is doing that thing again where it misses you', 'every minute without you feels like an hour',
        'I keep smiling at my phone because of you', 'I wish your shift was over already',
        'you are the best part of my day, every day', 'I miss your voice already', 'I miss your laugh so much',
        "I'm counting down until you're home", "nothing feels right when you're not around",
        'I just thought of you and forgot what I was doing', 'you make even boring days feel special',
        'my favourite notification is anything from you', "I'm sending you a hug through this phone",
        'I love you a little more than I did this morning', "you crossed my mind, and now you won't leave",
        'I miss annoying you', 'I miss the way you look at me', 'I wish I could hold your hand right now',
        'you are my safe place', 'I fall for you again every single day',
        "I'm the luckiest woman alive, and it's because of you", 'home is wherever you are',
        'I need my daily dose of you', 'I should be busy but I am thinking about you instead',
        'your Madam is officially missing her Sarkaar', 'I would pick you in every lifetime', 'you are my favourite thought',
        'I miss you like crazy', 'today feels incomplete without you', 'I just want to hear you laugh',
        'you are the answer to my prayers', 'my heart smiles every time I think of you',
        "I'm counting the hours until you're next to me", 'I love you more than jhumkas, and that is saying a lot',
        'I married my best friend and I still cannot believe it', 'my world is calmer with you in it',
        'you still give me butterflies', 'you are my favourite place to be', 'life with you is my favourite adventure',
        'I am proud to call you mine', 'I miss our little talks', 'I miss your silly jokes',
        'I keep replaying your smile in my head', 'I love being your Madam', 'you work so hard and I love you for it'
      ],
      extra: [
        'Come home soon.', 'Save me a hug.', 'Text me when you see this.', "Smile, it's from me.",
        'Eat something before you work.', 'Take a break and stretch.', 'Drink some water, not just chai.',
        'I owe you a hundred hugs.', "Call me when you're free.", "I'm all yours.", 'Be mine forever, okay?',
        "That's all. Just love.", 'No reason. Just because.', 'Hurry up and miss me back.', 'Your turn to miss me.',
        'Think of me for a second.', "You're doing amazing.", 'This heart is yours, keep it.', 'Sending kisses your way.',
        "I can't wait to see you.", 'Remember who loves you most.', 'Finish your shift and come back to me.',
        'I saved you the last piece of dessert.', 'Send me a voice note.', 'Your Madam is waiting.'
      ],
      sign: [' ~ your Madam', ' ~ Madam', '', ' ~ yours, always', ' ~ your wife'],
      curated: [
        'I miss you, Sarkaar 💜', 'Finish your shift and come back to me 😤💜', 'Player 2 needs Player 1 🎮💜',
        'Your niqab queen misses you 👑', 'Your Madam misses you 💜', 'Missing you. That is it. That is the message 💜',
        'When are you free? I miss you 🥺', 'Hold up, I just missed you again 💜', 'Come home soon, Sarkaar 💜',
        'Breaking news: Madam misses Sarkaar. More updates soon 📰💜', 'Loading hug... 99%... come home to complete it 🫶',
        'If missing you was a job, I would be employee of the month 🏆💜', 'Warning: very high levels of missing you detected 🚨💜',
        'Your Madam requests one (1) hug, delivered immediately 🫶', 'I would even watch you play games right now. That is love 🎮💜',
        'You + me + chai = my favourite evening ☕💜', 'The Wi-Fi is strong, but my connection to you is stronger 📶💜',
        'Roses are red, purple is better, I miss you, Sarkaar 💜', 'My heart just sent you a notification: it misses you 💌',
        'Quick reminder from your Madam: you are loved, endlessly 💜', 'Even Deadpool could not make me laugh like you do 💜',
        'Sending you one hug, two kisses, and all of my heart 💌', 'Sarkaar, permission to miss you a little extra today? 🥺',
        'Your Madam says: drink water, eat food, and come home 💜', 'I miss you in every language, but mostly in this one 💜'
      ]
    }
  };
  var EMO = ['💜', '🥺', '🫶', '💌', '✨', '👑💜', '🌸', '💜✨', '🤍', '😘', '💞', '🥰'];

  function heart(me) {
    var h = H[me] || H.sarkaar;
    if (Math.random() < 0.22) return pick(h.curated);
    var t = Math.floor(Math.random() * 3), g = pick(h.greet), s = pick(h.stmt), x = pick(h.extra), e = pick(EMO), z = pick(h.sign);
    if (t === 0) return g + ', ' + s + '. ' + x + ' ' + e + z;
    if (t === 1) {
      var g1 = g.replace(/^Hey /, '');
      if (/^My /.test(g1)) g1 = 'my ' + g1.slice(3);
      else if (/^(Beautiful|Sweetheart|Gorgeous|Pretty lady|Princess|Handsome|Hubby|Husband)$/.test(g1)) g1 = g1.charAt(0).toLowerCase() + g1.slice(1);
      return cap(s) + ', ' + g1 + ' ' + e + z;
    }
    return cap(s) + '. ' + x + ' ' + e + z;
  }

  /* ---------------- notification titles ---------------- */
  var TITLE = {
    sarkaar: ['Sarkaar misses you 💜', 'A heart from Sarkaar 💌', 'Sarkaar is thinking of you 💭', 'Incoming love from Sarkaar 💜',
      'Sarkaar sent you a hug 🫶', 'Your Sarkaar needs you 🥺', 'Special delivery for Madam 💌', 'Sarkaar misses his Madam 👑',
      'Psst, Madam 💜', 'Love note from Sarkaar ✨', 'Sarkaar is missing you again 🥺', 'Hey Madam, guess who misses you 😘'],
    shereen: ['Madam misses you 💜', 'A heart from Madam 💌', 'Madam is thinking of you 💭', 'Incoming love from Madam 💜',
      'Madam sent you a hug 🫶', 'Your Madam needs you 🥺', 'Special delivery for Sarkaar 💌', 'Madam misses her Sarkaar 👑',
      'Psst, Sarkaar 💜', 'Love note from Madam ✨', 'Madam is missing you again 🥺', 'Hey Sarkaar, guess who misses you 😘']
  };
  var NOTE_TITLE = ['A new note in your love jar 💌', 'Something sweet is waiting in your jar 🍯', 'Your love jar just got fuller 💜',
    'A little note just landed in your jar ✨', 'New love note waiting for you 💌', 'Your jar has a surprise 🎁'];
  var NOTE_BODY = { sarkaar: ['Sarkaar left you a note. Open one today.', 'Sarkaar wrote you something. Open your jar today.', 'From your Sarkaar, with love. One note a day.'],
    shereen: ['Madam left you a note. Open one today.', 'Madam wrote you something. Open your jar today.', 'From your Madam, with love. One note a day.'] };

  /* ---------------- love jar ideas ---------------- */
  var J = {
    sarkaar: {
      quality: ['loved more than you know', 'stronger than you think', 'the prettiest girl I know', 'my favourite person',
        'enough, exactly as you are', 'the calm in my storm', 'brilliant and so, so kind', 'the best decision I ever made',
        'smarter than you give yourself credit for', 'beautiful inside and out', 'my home', 'my best friend',
        'the reason I smile at my phone', 'a blessing in my life', 'braver than you believe', "funny, even when you don't try",
        'worth every wait', 'the queen of this house', 'deeply, completely loved', 'my favourite hello and my hardest goodbye'],
      habit: ['smile with your eyes', 'get excited about food', 'edit every video until it is perfect', 'pick the cutest jhumkas',
        'make purple look better than anyone', 'laugh at the funny parts of every movie', 'stay curious about everything',
        'make our home feel warm', 'look after everyone around you', 'light up when you talk about things you love',
        'hold my hand without thinking', 'stay patient with me', 'make ordinary days special', 'say my name',
        'look in a niqab, like a queen', 'take a hundred photos to get the perfect one', 'enjoy every little trend'],
      when: [['you feel low', 'you are loved more than you know, and this too shall pass.'],
        ['you miss me', 'close your eyes. I am sending you the biggest hug right now.'],
        ['you are angry with me', 'I am sorry, and I love you. Let me make it right.'],
        ["you can't sleep", 'think of our happiest day and breathe slowly.'],
        ['you feel tired', 'rest. You have done enough today.'],
        ['you need a laugh', 'imagine Deadpool talking to the camera about how cute you are.'],
        ['you doubt yourself', 'you have a BBA, a big heart and a husband who believes in you.'],
        ['it rains', 'make some chai and think of me.'], ['you are bored', 'send me your best selfie.'],
        ['you miss your family', 'they love you endlessly, and so does your Sarkaar.'],
        ['you are stressed', 'one thing at a time. I am right here.'],
        ['you need a hug', 'come find me. That is an order from your Sarkaar.']],
      mission: ['drink two extra glasses of water', 'send me a selfie with your favourite jhumkas', 'watch one funny clip and send me the best part',
        'thank Allah for three small things', 'take a five minute walk and enjoy the air', 'eat something you really love',
        'edit one cute reel just for fun', 'wear something purple', 'call someone you love', "write down one thing you're proud of",
        'take a nap without feeling guilty', 'send me a voice note saying hi', 'smile at yourself in the mirror',
        'tell me one thing that made you happy today', 'pick tonight\'s movie'],
      coupon: ['one long ride on the bike', 'one ice cream date, your choice', 'one movie night, you pick the film', 'one shoulder massage',
        'breakfast made by me', 'one day where you win every argument', 'a new pair of jhumkas', 'one surprise gajra',
        'one whole evening with my phone switched off', 'one big hug, anytime you want', 'one cup of chai made by me',
        'one shopping trip where I do not complain once'],
      memory: ['our Nikkah day', 'the day you said yes', 'our Mayoon night', 'the night of our Milad', 'the first time I called you my wife',
        'our first Marvel movie together', 'the first time you laughed at Deadpool', 'all those years of waiting for each other',
        'the moment I saw you on our wedding day'],
      proud: ['being so patient', 'being yourself, always', 'making a new house feel like home', 'handling everything so gracefully',
        'your degree and everything you worked for', 'how kindly you treat everyone', 'trying new things with me', 'staying strong on hard days'],
      grateful: ['you', 'the way you take care of me', 'your patience with my night shifts', 'every cup of chai you make',
        'having you as my wife', 'your laugh', 'your prayers for me', 'the way you make our room feel like home'],
      sign: ['', ' ~ your Sarkaar', ' ~ Sarkaar'],
      curated: ['Open this on a hard day: you are the strongest, kindest person I know.', 'I still smile when I think of the day you said yes.',
        "Today's task: smile once for me. I will be checking.", 'You make our home feel like home.', 'I am proud of you. Always.',
        'If today feels heavy, come sit with me. I will just listen.', 'Jhumkas, gajra, your laugh. My three favourite things on you.',
        "Pick tonight's movie. No complaints from me, promise.", 'You are my favourite notification, my favourite person and my favourite Madam.',
        'If I could marry you again, I would do it tomorrow.', 'You are the plot twist I always prayed for.',
        'Every love story is beautiful, but ours is my favourite.', 'You are my Player 2, forever. No respawns needed.',
        'Thank you for choosing me. I choose you too, every single day.', 'Your Sarkaar thinks you are perfect. That is the whole note.']
    },
    shereen: {
      quality: ['loved more than you know', 'the hardest worker I know', 'my favourite person', 'my safe place', 'my best friend',
        'the best decision I ever made', 'a wonderful husband', 'stronger than you think', 'funny, even at 3 am', 'my Sarkaar, always',
        'enough, exactly as you are', 'the reason I smile at my phone', 'so patient with me', 'a blessing in my life',
        'brilliant at everything you do', 'my hero', 'the calm in my storm', 'deeply, completely loved'],
      habit: ['work so hard for us', 'get excited about games', 'make me laugh when I am upset', 'take care of your family',
        'explain Marvel movies to me', 'plan little surprises', "look at me when you think I'm not watching",
        'hold my hand without thinking', 'make every problem feel smaller', 'call me Madam', 'make me feel safe',
        'remember the little things', 'look after your mother'],
      when: [['you feel tired', 'take a break. Your Madam is proud of you.'],
        ['your shift feels long', 'I am waiting for you, and so is a cup of chai.'],
        ['you miss me', "close your eyes. I'm sending you a hug."],
        ['you are stressed about work', 'breathe. You always figure it out.'],
        ['you are angry with me', "I'm sorry, and I love you. Come talk to me."],
        ["you can't sleep", 'think of our Nikkah day and smile.'],
        ['you need a laugh', 'imagine me trying to play your games.'],
        ['you doubt yourself', "look how far you've come. I'm so proud of you."],
        ['you need a hug', 'come find me. That is an order from your Madam.'],
        ['you feel low', 'you are loved more than you know, and this too shall pass.']],
      mission: ['eat a proper meal before your shift', 'stretch for five minutes', 'drink more water than chai', 'send me a voice note',
        'win one game for me', 'take a short walk', 'say one nice thing about yourself', 'come give me a hug',
        'go to sleep on time tonight', 'smile, your Madam said so', 'thank Allah for three small things',
        'tell me one good thing about your day', 'take your eyes off the screen for ten minutes'],
      coupon: ['one cup of chai made by me', 'your favourite dinner', 'one game night where I actually play with you', 'one foot massage',
        'one day of no complaints from me', 'one movie, you pick, no arguing', 'a long chat with no phones', 'one big hug, anytime you want',
        'breakfast in bed', "one ride on the bike, and I'll hold on tight"],
      memory: ['our Nikkah day', 'the day I said yes', 'our Mayoon night', 'the night of our Milad', 'the first time you called me your wife',
        'our first Marvel movie together', 'the first time you made me watch Deadpool', 'all those years of waiting for each other'],
      proud: ['working so hard for our family', 'being so patient with me', 'supporting your family', 'how kindly you treat your mother',
        'building a life for us', 'never giving up', 'making me laugh every day'],
      grateful: ['you', 'the way you take care of me', 'how hard you work', 'your hugs', 'the way you look after everyone', 'your patience',
        'every time you call me Madam'],
      sign: ['', ' ~ your Madam', ' ~ Madam'],
      curated: ['Drink water, eat something, and come back to me soon.', 'You work so hard for us. I see it, and I love you for it.',
        'My favourite part of the day is when you finally come home.', 'I am proud of you, Sarkaar.',
        'You owe me one cup of chai and a long chat. Pay up tonight.', 'Thank you for always making me laugh.',
        'If I could marry you again, I would do it tomorrow.', 'You are the answer to every prayer I made.',
        'Every love story is beautiful, but ours is my favourite.', "I'm your Player 2, forever. Don't lose me.",
        'Thank you for choosing me. I choose you too, every single day.', 'Your Madam thinks you are perfect. That is the whole note.']
    }
  };

  function note(me) {
    var j = J[me] || J.sarkaar, z = pick(j.sign);
    if (Math.random() < 0.15) return pick(j.curated);
    var w, a, b, c;
    switch (Math.floor(Math.random() * 12)) {
      case 10: return "Today's reminder: you are " + pick(j.quality) + '. Your tiny mission: ' + pick(j.mission) + '.' + z;
      case 11: return 'I love the way you ' + pick(j.habit) + ", and I'm so grateful for " + pick(j.grateful) + '.' + z;
      case 0: return "Today's reminder: you are " + pick(j.quality) + '.' + z;
      case 1: return 'I love the way you ' + pick(j.habit) + '.' + z;
      case 2: w = pick(j.when); return 'Open this when ' + w[0] + ': ' + w[1] + z;
      case 3: return 'A tiny mission for today: ' + pick(j.mission) + '.' + z;
      case 4: return 'This note is a coupon for ' + pick(j.coupon) + '. Valid forever, no questions asked.' + z;
      case 5: return 'Remember ' + pick(j.memory) + '? I still smile about it.' + z;
      case 6: a = pick(j.habit); do { b = pick(j.habit); } while (b === a); do { c = pick(j.habit); } while (c === a || c === b);
        return 'Three things I love: the way you ' + a + ', the way you ' + b + ', and the way you ' + c + '.' + z;
      case 7: return "I'm proud of you for " + pick(j.proud) + '.' + z;
      case 8: return "One thing I'm grateful for today: " + pick(j.grateful) + '.' + z;
      default: return 'You are ' + pick(j.quality) + ', and I love you for it.' + z;
    }
  }

  /* never repeat a recent one */
  function fresh(kind, make) {
    var key = 'ss.recent.' + kind, recent = [];
    try { recent = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    var out = make();
    for (var i = 0; i < 40 && recent.indexOf(out) !== -1; i++) out = make();
    recent.push(out); if (recent.length > 400) recent = recent.slice(-400);
    try { localStorage.setItem(key, JSON.stringify(recent)); } catch (e) {}
    return out;
  }

  window.SSL = {
    heart: function (me) { return fresh('heart.' + me, function () { return heart(me); }); },
    title: function (me) { return pick(TITLE[me] || TITLE.sarkaar); },
    note: function (me) { return fresh('note.' + me, function () { return note(me); }); },
    noteTitle: function () { return pick(NOTE_TITLE); },
    noteBody: function (me) { return pick(NOTE_BODY[me] || NOTE_BODY.sarkaar); }
  };
})();
