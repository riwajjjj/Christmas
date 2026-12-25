/* =====================================================================
   EDIT ALL THE WORDS HERE. {name}, {from} and {boss} fill themselves in.
   ===================================================================== */
window.CONFIG = {
    name: "My Love",
    from: "Rii",
    boss: "Gerald",
    since: "2026-10-07T00:55:00+05:45",     // the moment she said yes (for the day counter at the party)
    logo: ["NORTH POLE", "NIGHT SHIFT"],    // 11 letters or fewer per line
    tagline: "A very urgent Christmas job for {name}",
    partyAt: 10,                            // lights needed for the staff party (18 in total)

    // the phone call at the start
    call: [
        "{name}?? Oh thank goodness. It's {boss}. Head elf. We have a situation.",
        "Somebody left the cookie store unlocked. All 412 elves are lying in the snow, groaning.",
        "It's Christmas and I have NOBODY. Someone called {from} said you're good at everything.",
        "So you're hired! Do the jobs, earn the lights, and we can switch on the big tree. Please hurry."
    ],
    decline: ["Decline", "nope", "nice try", "{boss} is crying", "fine, answer"],

    // sign = the wooden sign on the building, 8 letters or fewer
    jobs: [
        {id: "drop", name: "Rooftop drop", sign: "SLEIGHS"},
        {id: "sled", name: "Sledge hill", sign: "SLEDGE"},
        {id: "momo", name: "Momo rush", sign: "MOMO"},
        {id: "snow", name: "Snowman ambush", sign: "SNOW"},
        {id: "wires", name: "Untangle the lights", sign: "LIGHTS"},
        {id: "post", name: "Lost parcels", sign: "POST"}
    ],

    // what YOU say in the town. Each time she talks to you, you say the next one.
    // { ask, options: [[button, your reply], ...] } is a question she can answer.
    rii: [
        {
            lines: ["oh thank god. a person who can stand up.",
                {
                    ask: "be honest. how do i look in this sweater?", options: [
                        ["A) cute", "ok wow. going to wear it forever now."],
                        ["B) like an elf", "gerald gave it to me. i had no choice."],
                        ["C) who are u", "that's fair. it's dark."]]
                }]
        },
        {
            lines: ["don't tell gerald but i've been carrying the same box for 3 hours.", "it's empty.", "anyway i found this in the snow. it's a tulip. it's yours."],
            gives: "tulip"
        },
        {lines: ["mochi walked past me 4 times today to follow u.", "i feed that cat."]},
        {lines: ["it's -6 and gerald says hugs count as heating.", "i don't make the rules."], hug: true},
        {
            lines: [{
                ask: "i got u a christmas present. guess what it is.", options: [
                    ["A) something nice", "it's this. u're standing in it."],
                    ["B) a box", "how did u know about the box."],
                    ["C) nothing", "wow. ok. it's a whole town but ok."]]
            }]
        }
    ],
    // five tulips hidden in the snow. She reads these in order, whichever tulip she finds first
    tulips: [
        "21 september. our first hangout. \"strictly friends\".",
        "u dug up a tulip for this. it was sleeping.",
        "12:55 am. one multiple choice question. u picked the right answer.",
        "1 november. ur first flowers from me. they weren't tulips. i'm fixing that now.",
        "10 october, the first time u said i love u. i acted calm. i was not calm."
    ],
    // what you say after a snowball fight (first to 5)
    fight: {
        win: ["ok ok. u win.", "there's snow in my ear."],
        lose: ["5. i win.", "loser buys momo. i don't make the rules."]
    },
    // Gerald's call when she has enough lights
    alarm: ["{name}!! IT'S {boss}! WE HAVE ENOUGH LIGHTS!", "THE TREE! GET TO THE BIG TREE! Follow the arrow! I'm crying, but the GOOD kind!"],
    bossTips: ["Start with the momo stall. Nobody has ever been sad at the momo stall.", "The snowmen have become aggressive. We don't know why.", "If you see {from}, tell him to stop staring and carry the boxes.", "The sledge seats two and a cat. Don't let {from} steer."],
    sick: ["I had one cookie. Then I had ninety.", "Tell my wife I love her. Tell the cookies I don't regret it.", "Is it still Christmas? Wake me when it's Dashain."],
    cat: {
        name: "Mochi",
        lines: ["mrrp? oh hi", "prrr. best human", "that's my nose", "i followed u here from the other website"]
    },

    // THE STAFF PARTY. This is a first draft in your style: change it so it's really yours.
    party: {
        title: "You saved Christmas!",
        message: "merry christmas {name}. our first one.\n\nthis time last year u were just my friend and i had no idea any of this would happen. now i'm making u a whole town bcz i wanted to spend christmas somewhere with u.\n\nthe elves are useless, gerald is crying, but u are here, so it's my favourite christmas.\n\ni love u.",
        sign: "<3",
        photo: "us.jpg",     // put this file next to index.html. "" = no photo
        caption: "us"
    }
};