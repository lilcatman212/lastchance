(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.characters = {
    john: {
      name: 'John Miller', age: 58, role: 'Sam\'s father. A warehouse supervisor.',
      summary: 'Never went to college and has worked nights his whole life. Lost his wife on 9/11 and his house in the crash, and found a reason to keep going in his granddaughter.',
      mood: function () { return 'shaken'; }
    },
    sam: {
      name: 'Sam Miller', age: 34, role: 'Veteran. Cybersecurity specialist.',
      summary: 'Four tours in Iraq over six years, then a quiet job at a quant firm so he could be home with his family. Left-handed since the day he picked up a crayon.',
      defaultMood: 'gone'
    },
    reyes: {
      name: 'Det. Frank Reyes', age: 49, role: 'Westchester County Police',
      summary: 'A seasoned homicide detective who has watched the war follow too many veterans home. Overworked, practical, and eager to close a clean file.',
      defaultMood: 'guarded'
    },
    rachel: {
      name: 'Rachel Miller', age: 32, role: 'Sam\'s wife. An elementary school librarian.',
      summary: 'She waited out three deployments and thought the waiting was over. Warm, exhausted, and fierce about her six-year-old.',
      defaultMood: 'raw'
    },
    marcus: {
      name: 'Marcus Vance', age: 31, role: 'Senior quantitative analyst at Sam\'s firm',
      summary: 'An Ivy League finance shark who resented how easy Sam made hard work look.',
      defaultMood: 'defensive'
    },
    elena: {
      name: 'Elena Rostova', age: 42, role: 'VP of cybersecurity at Sam\'s firm',
      summary: 'Precise, composed, and the person who hired Sam because nothing rattled him.',
      defaultMood: 'composed'
    },
    dana: {
      name: 'Dana Whitfield', age: 38, role: 'HR director at Sam\'s firm',
      summary: 'Discreet and careful. She keeps a lot of other people\'s secrets, and one of her own.',
      defaultMood: 'wary'
    },
    examiner: {
      name: 'Dr. Priya Nair', age: 49, role: 'Westchester County medical examiner',
      summary: 'Careful and unhurried. She says only what the body supports.',
      defaultMood: 'measured'
    },
    devon: {
      name: 'Cpl. Devon Brooks', age: 28, role: 'Served under Sam in Iraq',
      summary: 'Twitchy, loyal and guilt-ridden. Never really came home from the war.',
      defaultMood: 'nervous'
    },
    mercer: {
      name: 'Staff Sgt. Caleb Mercer', age: 35, role: 'Sam\'s former squad leader',
      summary: 'A decorated career soldier at Fort Drum with a promotion board in December.',
      defaultMood: 'courteous'
    }
  };
})();
