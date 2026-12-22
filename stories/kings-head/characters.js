(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Ages and a few details are drafts for the owner to settle.
  G.characters = {
    abaigh: { name: 'Abaigh', age: 38, role: 'Wealthy and extravagant.', summary: 'Rich, generous with her money and careful never to explain where it came from.', defaultMood: 'bright' },
    nicole: { name: 'Nicole', age: 36, role: 'Fearful but adventurous.', summary: 'Curious about everything and startled by most of it.', defaultMood: 'uneasy' },
    caitlin: { name: 'Caitlin', age: 37, role: 'Intimidating, kind once you know her.', summary: 'Blunt on the surface, loyal underneath.', defaultMood: 'steady' },
    cameron: { name: 'Cameron', age: 28, role: 'Bartender.', summary: 'Finds everything a joke until it stops being funny.', defaultMood: 'cheerful' },
    jimbo: { name: 'Jimbo', age: 68, role: 'A regular for decades.', summary: 'Grumpy, suspicious, and convinced everyone is out to get him.', defaultMood: 'sour' },
    wife: { name: 'Julie', age: 64, role: 'Jimbo\'s wife.', summary: 'Sweet and welcoming, and the only person who keeps Jimbo in check.', defaultMood: 'warm' },
    paiva: { name: 'Paiva', age: 22, role: 'Bartender.', summary: 'Quiet, dependable, and eager to get home.', defaultMood: 'tired' },
    kevin: { name: 'Kevin', age: 32, role: 'Newsboy on the corner.', summary: 'Knows everyone, and everyone knows him.', defaultMood: 'chatty' },
    dan: { name: 'Constable Dan', age: 41, role: 'Garda officer.', summary: 'Wants cold facts and to be home before supper.', defaultMood: 'brisk' },
    drumm: { name: 'Constable Drumm', age: 24, role: 'New to the force.', summary: 'Fresh eyes, big shoes to fill, and the occasional wrong conclusion.', defaultMood: 'eager' },
    henue: { name: 'Henue', age: 45, role: 'Looks rich. Is broke.', summary: 'A playboy philanthropist on the surface, living on credit and other people\'s money underneath.', defaultMood: 'expansive' },
    liam: { name: 'Liam', age: 30, role: 'Troublemaker.', summary: 'Only interested in what things cost and who can be talked round.', defaultMood: 'sly' },
    weston: { name: 'Weston', age: 27, role: 'Well-travelled stranger.', summary: 'Has been everywhere in the world, he says, except this pub.', defaultMood: 'courteous' },
    simon: { name: 'Simon', age: 44, role: 'Owner of the King\'s Head.', summary: 'Has lived above the bar for twenty years and never had trouble with the locals.', defaultMood: 'harassed' }
  };

  // Spoiler-safe lines for the Who's who guide: `who` is the one-line label, `intro` what any guest could tell you.
  var PUBLIC = {
    simon: ['Owns the King\'s Head', 'Has run the pub for twenty years and lives upstairs.'],
    paiva: ['Works behind the bar', 'Quiet and dependable, and keen to get home after the shift.'],
    cameron: ['Works behind the bar', 'Quick with a joke and a pint.'],
    weston: ['A visitor to the pub', 'A well-travelled stranger passing through tonight.'],
    kevin: ['Sells newspapers on the corner', 'Knows everyone in the street, and everyone knows him.'],
    jimbo: ['A regular for decades', 'Has drunk in the King\'s Head longer than most can remember.'],
    wife: ['Jimbo\'s wife', 'Warm and welcoming, and the only one who can keep Jimbo in check.'],
    abaigh: ['Out with friends', 'Generous and theatrical, always the loudest voice at the table.'],
    nicole: ['Out with friends', 'Curious about everything and startled by most of it.'],
    caitlin: ['Out with friends', 'Direct and hard to charm, loyal to those she trusts.'],
    henue: ['A well-dressed guest', 'Cheerful, generous with his company, and fond of a big entrance.'],
    liam: ['A familiar face', 'Known around the street, for better and worse.'],
    dan: ['Garda constable', 'Wants the facts, and wants to be home before supper.'],
    drumm: ['Garda constable', 'Young and new to the force, eager to prove himself.']
  };
  Object.keys(PUBLIC).forEach(function (id) {
    if (G.characters[id]) { G.characters[id].who = PUBLIC[id][0]; G.characters[id].intro = PUBLIC[id][1]; }
  });
})();
