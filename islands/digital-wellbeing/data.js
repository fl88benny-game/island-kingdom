export const WELLBEING_ISLANDS = Object.freeze({
 'wellbeing-body-island': {key:'body',short:'Body & Rest',name:'Body & Rest Isle',theme:'Move, Rest & Sleep',color:'#a8d9bd',group:'wellbeing'},
 'wellbeing-mind-island': {key:'mind',short:'Mind & Respect',name:'Mind & Respect Isle',theme:'Feel Good & Be Kind',color:'#d7bedb',group:'wellbeing'},
 'wellbeing-detox-island': {key:'detox',short:'Real World Detox',name:'Real World Detox Isle',theme:'Enjoy Life Away from Screens',color:'#e3ca91',group:'wellbeing'}
});
export const WELLBEING_ARCHIPELAGO = Object.freeze({name:'Digital Wellbeing',islands:Object.keys(WELLBEING_ISLANDS)});
const rule=(islandId,title,points,remember)=>({islandId,title,points,remember});
export const WELLBEING_GUIDE = Object.freeze({
 'wellbeing-posture-chair':rule('wellbeing-body-island','Posture Chair Sculpture',[
  'Sit up straight. Keep both feet flat on the floor.', 'Keep your screen at eye level and your wrists straight.', 'A good sitting position helps keep your body from hurting.'
 ],'Sit well. Help your body feel good.'),
 'wellbeing-lookout':rule('wellbeing-body-island','20-20 Lookout Telescope',[
  'Every 20 minutes, look away from your screen.', 'Look at something far away for 20 seconds.', 'Remember to blink, too.'
 ],'20 minutes on a screen? Look far away for 20 seconds.'),
 'wellbeing-bike-rack':rule('wellbeing-body-island','Active Bike Rack',[
  'Do not sit with a screen all day.', 'Stand up, run, ride a bike, or take a walk.', 'Set an alarm to help you remember to move.'
 ],'Get up and move your body!'),
 'wellbeing-moon-hammock':rule('wellbeing-body-island','Goodnight Moon Hammock',[
  'Turn off all screens at least one hour before bed.', 'Give your mind time to rest.', 'You can go online again in the morning.'
 ],'Screens off. Sleep well.'),
 'wellbeing-alarm-clock':rule('wellbeing-body-island','Giant Alarm Clock',[
  'Set an alarm to plan your screen time.', 'When it rings, put your phone or tablet down.', 'Go and enjoy life away from the screen.'
 ],'Hear the alarm? Time for a break!'),
 'wellbeing-phone-booth':rule('wellbeing-mind-island','Warm Heart Phone Booth',[
  'Do you feel worried, sad, or upset online? Take a break.', 'Talk to an adult you trust.', 'You can also call a help line. You do not have to give your name.'
 ],'You are not alone. Ask for help.'),
 'wellbeing-balance-seesaw':rule('wellbeing-mind-island','Life Balance Seesaw',[
  'Are you losing sleep or always looking for more likes?', 'Do you get angry away from screens or use them in secret?', 'These may be signs of too much screen time. Ask an adult for help.'
 ],'Make time for sleep, friends, and play.'),
 'wellbeing-true-mirror':rule('wellbeing-mind-island','True-Self Mirror',[
  'Ads and photos of stars may be changed to look perfect.', 'Real people look different. That is OK!', 'You do not need to look like a photo. Be yourself.'
 ],'The real you is wonderful!'),
 'wellbeing-prism-fountain':rule('wellbeing-mind-island','Rainbow Prism Fountain',[
  'Be kind to everyone online and in real life.', 'Toys, clothes, and jobs can be for anyone, not just boys or girls.', 'Respect transgender people, too. Their gender may be different from what people thought when they were born.'
 ],'Everyone is welcome. Let people be themselves.'),
 'wellbeing-lotus-pond':rule('wellbeing-mind-island','Calm Lotus Pond',[
  'Doing many things online at once can make your mind tired.', 'Do one thing at a time.', 'Take a quiet break to help you feel good and think clearly.'
 ],'A quiet break helps your mind.'),
 'wellbeing-picnic-sketch':rule('wellbeing-detox-island','Picnic & Sketch Blanket',[
  'Try something fun away from screens.', 'Write a letter on paper to a friend.', 'Draw a picture from your own ideas. You do not need a screen!'
 ],'Make something with your own hands.'),
 'wellbeing-radio-gazebo':rule('wellbeing-detox-island','Retro Radio Gazebo',[
  'Give your eyes a rest.', 'Listen to music, news, or a fun talk show on the radio.', 'You can listen without looking at a screen.'
 ],'Listen and let your eyes rest.'),
 'wellbeing-treehouse-books':rule('wellbeing-detox-island','Cozy Treehouse Book Nook',[
  'Find a comfortable place and read a paper book.', 'Enjoy a story and relax.', 'You can also learn something new in the real world.'
 ],'Open a book. Try something new.'),
 'wellbeing-friends-campfire':rule('wellbeing-detox-island','Friends Campfire Circle',[
  'Take a break from the online world. Turn off your phone or tablet.', 'Spend time with friends in real life.', 'Enjoy real moments together, not just the best photos online.'
 ],'Put screens away. Make time for friends.'),
 'wellbeing-world-globe':rule('wellbeing-detox-island','Real World Globe',[
  'Online games are fun, but do not let them fill your whole day.', 'Make time for the world around you.', 'Some of the best things in life happen away from screens!'
 ],'Play, then go and enjoy the real world.')
});
