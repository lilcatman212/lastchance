(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  var DIR = 'stories/unsent-letter/assets/evidence/';

  // Items the player can study and later reopen from the journal. Nothing here says what any of it means.
  G.evidence = {
    E_note: {
      label: 'The note on the desk',
      kind: 'document',
      paper: 'note',
      lines: [`I'm sorry, I couldn't take it any longer.`, `I had to do it.`, `Love,`],
      effects: { clue: ['C_NOTE'] }
    },

    E_card: {
      label: 'The birthday card',
      kind: 'document',
      paper: 'card',
      lines: [`To Marley,`, `Happy 6th birthday, bug!`, `Love, Daddy`],
      effects: { clue: ['C_HAND'] }
    },

    E_photos: {
      label: 'The family photographs on the shelf',
      kind: 'photos',
      effects: { clue: ['C_HAND'] },
      items: [
        { src: DIR + 'bat.png', alt: 'A man at a ballpark with a bat.' },
        { src: DIR + 'bbq.png', alt: 'A man grilling at a barbecue.' },
        { src: DIR + 'crayon.png', alt: 'A little girl coloring at a table.' },
        { src: DIR + 'family.png', alt: 'A family of three on a porch.' }
      ]
    },

    E_phone: {
      label: `Sam's BlackBerry`,
      kind: 'phone',
      apps: [
        {
          kind: 'messages', name: 'Messages',
          messages: [
            {
              id: 'unknown', dir: 'IN', who: 'Unknown', subject: '', time: 'Fri 10:14 PM',
              body: [`Outside. Let me in the side door.`],
              effects: { clue: ['C_TEXT'], journal: [`A text reached Sam's phone at 10:14 PM on Friday from a number with no name.`] }
            },
            {
              id: 'to_rachel', dir: 'OUT', who: 'To: Rachel', subject: '', time: 'Fri 9:30 PM',
              body: [`Tell her yes, pancakes tomorrow. Finishing a file. Love you both.`]
            },
            {
              id: 'from_rachel', dir: 'IN', who: 'Rachel', subject: '', time: 'Fri 8:40 PM',
              body: [`Marley won't sleep. She wants to know if you'll still make the birthday pancakes. xo`]
            },
            {
              id: 'from_dad', dir: 'IN', who: 'Dad', subject: '', time: 'Fri 6:30 PM',
              body: [`Nine o'clock. Bringing the long cord and a thermos. Don't start without me.`]
            },
            {
              id: 'from_elena', dir: 'IN', who: 'Elena R.', subject: '', time: 'Fri 4:15 PM',
              body: [`Got your request. We don't run that kind of toolkit here. Can it wait until Monday?`]
            },
            {
              id: 'from_marcus', dir: 'IN', who: 'Marcus V.', subject: '', time: 'Thu 6:02 PM',
              body: [`We need to talk about what you've been doing on the servers at night. Tomorrow. Don't make me go to Elena.`]
            },
            {
              id: 'to_pediatrics', dir: 'IN', who: 'Westchester Pediatrics', subject: '', time: 'Wed 9:00 AM',
              body: [`Reminder: Marley's six-year checkup is Tuesday at 3:30 PM.`]
            }
          ]
        },
        { kind: 'calls', name: 'Call Log', entries: [], empty: 'Call history cleared.' },
        {
          kind: 'contacts', name: 'Contacts',
          people: [
            { name: 'Brenda (Rachel\'s mom)', group: 'Family', lines: ['Brenda Hale', 'Mobile 914-555-0117'] },
            { name: 'Dad', group: 'Family', lines: ['John Miller', 'Mobile 914-555-0188'] },
            { name: 'Rachel', group: 'Family', lines: ['Rachel Miller', 'Mobile 914-555-0121'] },
            { name: 'Alonzo\'s Pizza', group: 'Local', lines: ['914-555-0170'] },
            { name: 'Dana W.', group: 'Work', lines: ['Dana Whitfield', 'Human Resources', 'Work 914-555-0144'] },
            { name: 'Devon B.', group: 'Army', lines: ['Cpl. Devon Brooks', 'Mobile 201-555-0163'] },
            { name: 'Elena R.', group: 'Work', lines: ['Elena Rostova', 'Cybersecurity', 'Mobile 914-555-0132'] },
            { name: 'Hector (next door)', group: 'Local', lines: ['Hector Ruiz', 'Mobile 914-555-0109'] },
            { name: 'Marcus V.', group: 'Work', lines: ['Marcus Vance', 'Quantitative Research', 'Work 914-555-0151'] },
            { name: 'Pediatrics', group: 'Local', lines: ['Westchester Pediatrics', '914-555-0120'] },
            { name: 'SSG Mercer', group: 'Army', lines: ['SSG Caleb Mercer', 'Fort Drum', 'Mobile 315-555-0142'] },
            { name: 'Tom G.', group: 'Army', lines: ['Tom Gaines', 'Mobile 518-555-0192'] }
          ]
        },
        {
          kind: 'photos', name: 'Photos',
          items: [
            { src: DIR + 'balloons.png', alt: 'A little girl surrounded by balloons.' },
            { src: DIR + 'pancakes.png', alt: 'A plate of pancakes.' },
            { src: DIR + 'unit.png', alt: 'A group of soldiers in desert camouflage.' },
            { src: DIR + 'selfie.png', alt: 'A couple in a car with a child in the back.' }
          ]
        },
        {
          kind: 'calendar', name: 'Calendar',
          days: [
            { when: 'Fri Nov 6', items: [{ what: 'Pick up the cake', time: '3:30 PM' }, { what: 'Decorations', time: '7:00 PM' }, { what: 'Dad arrives', time: '9:00 PM' }] },
            { when: 'Sat Nov 7', items: [{ what: 'Marley turns 6', time: '10:00 AM' }, { what: 'Pancakes', time: '8:00 AM' }] },
            { when: 'Tue Nov 10', items: [{ what: 'Marley checkup', time: '3:30 PM' }] }
          ]
        },
        {
          kind: 'notes', name: 'Notes',
          notes: [
            { title: 'Party list', body: ['Balloons (blue, yellow)', 'Streamers', 'Candles x6', 'Flour, eggs, strawberries', 'Folding chairs from Hector'] },
            { title: 'House', body: ['Dad: two-bedroom on Birch?', 'Ask Rachel about the inspection'] }
          ]
        }
      ]
    }
  };
})();
