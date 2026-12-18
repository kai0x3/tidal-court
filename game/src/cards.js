// Lanterns of the Tidal Court — original card set.
// Suits: Moon (control), Wave (tempo), Ember (damage), Leaf (growth).
// Every card shows its Tide cost, and creatures show Attack / Health.
window.TIDAL_CARDS = [
  { id:'moth',    name:'Glimmer Moth',      suit:'Moon',  cost:1, atk:2, hp:1, art:'🦋', trait:'Rush',   text:'Rush. Can attack at once.', flavor:'It follows lanterns home.' },
  { id:'crab',    name:'Brassback Crab',    suit:'Wave',  cost:1, atk:1, hp:3, art:'🦀', trait:'Guard',  text:'Guard. Enemies must attack this first.', flavor:'Its shell rings like a bell.' },
  { id:'sprout',  name:'Pond Sprout',       suit:'Leaf',  cost:1, atk:1, hp:2, art:'🌱', trait:'Bloom',  text:'Bloom: gain +1 Health when played.', flavor:'First green after the tide.' },
  { id:'fox',     name:'Ember Fox',         suit:'Ember', cost:2, atk:3, hp:2, art:'🦊', trait:'Rush',   text:'Rush. Can attack at once.', flavor:'Sparks trail from its tail.' },
  { id:'owl',     name:'Tidewatch Owl',     suit:'Moon',  cost:2, atk:2, hp:3, art:'🦉', trait:'Draw',   text:'When played, draw a card.', flavor:'It counts every wave twice.' },
  { id:'turtle',  name:'Lantern Turtle',    suit:'Wave',  cost:2, atk:1, hp:5, art:'🐢', trait:'Guard',  text:'Guard. Enemies must attack this first.', flavor:'A harbour that walks.' },
  { id:'frog',    name:'Chorus Frog',       suit:'Leaf',  cost:2, atk:2, hp:2, art:'🐸', trait:'Heal',   text:'When played, restore 3 Life.', flavor:'Its song mends the shore.' },
  { id:'eel',     name:'Storm Eel',         suit:'Wave',  cost:3, atk:4, hp:2, art:'🐍', trait:'Rush',   text:'Rush. Can attack at once.', flavor:'Lightning, taught to swim.' },
  { id:'stag',    name:'Mossback Stag',     suit:'Leaf',  cost:3, atk:3, hp:4, art:'🦌', trait:'Bloom',  text:'Bloom: gain +1 Health when played.', flavor:'Antlers full of spring.' },
  { id:'cat',     name:'Harbour Cat',       suit:'Moon',  cost:3, atk:3, hp:3, art:'🐱', trait:'Draw',   text:'When played, draw a card.', flavor:'Nine lives, all borrowed.' },
  { id:'phoenix', name:'Cinder Phoenix',    suit:'Ember', cost:4, atk:5, hp:3, art:'🔥', trait:'Rush',   text:'Rush. Can attack at once.', flavor:'Ash remembers the flame.' },
  { id:'golem',   name:'Reef Golem',        suit:'Wave',  cost:4, atk:3, hp:7, art:'🪨', trait:'Guard',  text:'Guard. Enemies must attack this first.', flavor:'The reef stands up.' },
  { id:'unicorn', name:'Moonmane Unicorn',  suit:'Moon',  cost:5, atk:5, hp:5, art:'🦄', trait:'Heal',   text:'When played, restore 3 Life.', flavor:'Moonlight with a heartbeat.' },
  { id:'dragon',  name:'Tidal Dragon',      suit:'Wave',  cost:6, atk:7, hp:6, art:'🐉', trait:'',       text:'A legend of the deep court.', flavor:'The tide bows when it passes.' },
  { id:'bear',    name:'Old Pine Bear',     suit:'Leaf',  cost:5, atk:6, hp:6, art:'🐻', trait:'Guard',  text:'Guard. Enemies must attack this first.', flavor:'Winter could not move him.' },
  { id:'spark',   name:'Spark Sigil',       suit:'Ember', cost:1, atk:0, hp:0, art:'✨', trait:'Spell',  text:'Spell: deal 2 damage to the Keeper.', flavor:'A small, rude star.' },
  { id:'wave',    name:'Crashing Wave',     suit:'Wave',  cost:3, atk:0, hp:0, art:'🌊', trait:'Spell',  text:'Spell: deal 3 damage to all enemy creatures.', flavor:'The court adjourns.' },
  { id:'moon',    name:'Moonlit Blessing',  suit:'Moon',  cost:2, atk:0, hp:0, art:'🌙', trait:'Spell',  text:'Spell: restore 6 Life and draw a card.', flavor:'The moon keeps your place.' },
];
window.TIDAL_SUIT_ICON = { Moon:'☾', Wave:'≈', Ember:'♨', Leaf:'❦' };
