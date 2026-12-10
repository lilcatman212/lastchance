(function () {
  'use strict';

  // Multiplayer only: what the deciding character says aloud once an option is picked. Keyed by scene id and option label.
  window.GAME = window.GAME || { scenes: {}, characters: {} };
  window.GAME.choiceLines = {
    [`U_call|Offer to drive over and help him tonight.`]: [`I can be there in forty minutes. Let me bring coffee and a ladder.`, `Humor your old man. You shouldn't be doing all this alone.`],
    [`U_call|Ask what is really bothering him.`]: [`Sam, what's going on? You sound like you're carrying something heavy.`, `You can tell me. I've heard worse than you think.`],
    [`U_call|Tell him you will be there at nine.`]: [`Nine it is. I'll be there with the long extension cord.`, `Go finish your work, kid.`],

    [`U_found|Call 911 right now.`]: [`Nine one one. My son is dead. He's dead.`, `It's the house on the corner of Hawthorne Road. Please hurry.`],
    [`U_found|Look at the room before anyone else touches it.`]: [`Think, John. Think. Don't touch anything.`, `Look first. Look at all of it, before they take it away from you.`],

    [`U_hub|The desk: the note, the pen and the pistol.`]: [`Let's start with the desk.`, `The note, the pen and the gun. All of it.`],
    [`U_hub|The floor around the desk and the chair.`]: [`Check the floor. Something got knocked over in here.`, `Start with the chair.`],
    [`U_hub|The doors and windows.`]: [`How did anyone get in here? Check every door and window.`, `Let's see what's locked and what isn't.`],
    [`U_hub|The family photos on the shelf.`]: [`Let me look at the photographs on that shelf.`, `There's a lot of family up here. I want to see.`],
    [`U_hub|Sam's BlackBerry on the desk.`]: [`His phone's right there. Let me see it.`, `Somebody wiped the call log. I wonder what's left.`],
    [`U_hub|The desktop computer.`]: [`The computer's still on. Let me see what he was working on.`, `A file he needed to finish. I'll start with the screen.`],
    [`U_hub|Call Rachel.`]: [`I have to call Rachel.`, `She shouldn't hear this from a stranger.`],
    [`U_hub|Call it in. That is enough for now.`]: [`That's enough. I've seen what I needed to see.`, `Time to call the police.`],
    [`U_hub|Wait outside for Rachel's car.`]: [`I'll wait outside for Rachel.`, `She'll be here any minute.`],

    [`U_x_desk|Lift the note to read it closer.`]: [`I need to read this properly.`, `Just for a second. I'll put it right back.`],
    [`U_x_desk|Read it where it lies.`]: [`Don't touch it. Read it where it is.`, `Look, but don't move a thing.`],
    [`U_x_floor|Pick up the torn button.`]: [`That button isn't Sam's.`, `I'm taking a closer look.`],
    [`U_x_floor|Leave the button where it is.`]: [`Leave it. Somebody else needs to see where it fell.`, `I'll remember exactly where it is.`],

    [`U_call_rachel|Tell her the truth.`]: [`Rachel, I need you to sit down. It's Sam.`, `He's gone, honey. He's dead. I'm so sorry.`],
    [`U_call_rachel|Ask her to come home and say nothing else.`]: [`Rachel, I need you to come to the house. Right away.`, `No, I can't say it on the phone. Just drive carefully.`],

    [`U_q1|Tell it straight: the spare key, about 6:40.`]: [`I used the spare key. It was about twenty to seven.`, `Sam's car was in the driveway and the porch light was on.`],
    [`U_q1|Shade it: say you got there around seven.`]: [`I got here around seven, give or take.`, `I didn't look at the time. I wasn't thinking about the time.`],
    [`U_q1|Snap at him: your son is dead and he wants a timeline.`]: [`My son is dead and you want me to give you a timeline?`, `What difference does it make what time I got here?`],

    [`U_q2|Tell him about Friday's call, including the crayon, the file and the buddy.`]: [`We talked Friday at ten past six. About eleven minutes.`, `He said he had a file to finish, and that a buddy might stop by.`, `He joked that Marley is left-handed, just like him.`],
    [`U_q2|Walk him through what you found in the basement.`]: [`Let me tell you what I saw down there.`, `The gun was in the wrong hand, and there's a button on the floor.`],
    [`U_q2|Tell him you spoke Friday evening and Sam sounded fine.`]: [`We talked Friday evening. He sounded fine.`, `He was excited about Marley's party.`],
    [`U_q2|Say you have not spoken to Sam since Wednesday.`]: [`I haven't talked to him since Wednesday.`, `We were just going to see each other this morning.`],

    [`U_second_guess|Tell him everything Sam said: the crayon, the file and the buddy.`]: [`All right. Sam called me Friday at ten past six.`, `He said a file needed finishing, and that a buddy might stop by.`, `And he's left-handed. He's always been left-handed.`],
    [`U_second_guess|Tell him only that Sam was left-handed.`]: [`Sam's left-handed. He always has been.`, `Look at your photograph again.`],
    [`U_second_guess|Tell him nothing. You do not trust him yet.`]: [`I've told you what I know.`, `I'm not saying another word until I understand what you think happened.`],

    [`U_rachel_john|Hold her and let her cry.`]: [`I've got you, Rachel. I've got you.`, `You don't have to say anything.`],
    [`U_rachel_john|Ask her gently what Sam said this week.`]: [`Rachel, did Sam say anything this week?`, `Anything at all, even something small. It might matter.`],
    [`U_rachel_reyes|Start with Marley's birthday party.`]: [`Mrs. Miller, tell me about the party. I'm told it was today.`, `I'd like to hear about your husband the way you knew him.`],
    [`U_rachel_reyes|Ask the standard questions: sleep, mood, money, guns in the house.`]: [`I have to ask a few questions about your husband's recent habits.`, `Had he been sleeping? Any money trouble? Any weapons in the house?`],

    [`U_map|Sit with Rachel in the kitchen.`]: [`Let me sit with Rachel for a while.`, `She shouldn't be alone in that kitchen.`],
    [`U_map|Ask John to speak to Rachel for you.`]: [`Mr. Miller, I need a favor.`, `I need you to speak to her for me.`],
    [`U_map|Open Sam's laptop.`]: [`Let's see what's on Sam's laptop.`, `He never let it out of his sight. I want to know why.`],
    [`U_map|Knock on the neighbors' doors along Hawthorne Road.`]: [`I'll knock on a few doors.`, `Somebody on this street saw something Friday night.`],
    [`U_map|Go back down to the basement office.`]: [`I want another look downstairs.`, `I'm not finished with that room.`],
    [`U_map|Drive to the firm and ask for Elena.`]: [`That laptop points straight at Sam's firm.`, `I'm going to find out who he was working for.`],

    [`U_kitchen|Tell him about the argument on Thursday night.`]: [`We had a fight on Thursday night.`, `I told him I was tired of his secrets.`],
    [`U_kitchen|Keep it to yourself.`]: [`I don't know what else I can tell you.`, `Please. Just find out what happened to him.`],
    [`U_rachel_relay|Persuade Rachel to give the laptop to Reyes.`]: [`Rachel, I need you to trust this man.`, `Give him Sam's laptop. Please.`],
    [`U_rachel_relay|Take the laptop yourself and tell no one.`]: [`Leave the laptop with me, Rachel.`, `I'll make sure it stays safe.`]
  };
})();
