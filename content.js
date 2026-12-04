/* Bayt Kfarchima content: every room, its decorations, props and the cards Anna shows.
   Shared by the 3D house (app.js) and the page version (page.js). */
window.BAYT_ROOMS = (() => {
  const H = 650;
  const ART = window.ART;
  const T = (s) => `<span class="todo">${s}</span>`;
  return [
    {
      id: 'welcome', en: 'Welcome', ar: 'أهلا',
      decor: [
        { wall: 'N', at: 750, y: -380, w: 1200, h: 340, html: ART.W.calligraphy, txt: true },
        { wall: 'W', at: 750, y: -360, w: 720, h: 400, html: ART.W.logo, txt: true },
        { wall: 'S', at: 750, y: -360, w: 900, h: 360, html: ART.W.noticeboard, txt: true },
      ],
      props: [
        { u: 760, v: 560, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
        { u: 1080, v: 520, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
        { u: 170, v: 180, w: 200, h: 300, art: ART.S.plant },
        { u: 1330, v: 180, w: 200, h: 300, art: ART.S.plant },
        { u: 420, v: 470, w: 520, h: 360, art: ART.S.teacherDesk },
        { u: 440, v: 340, w: 300, h: 400, y: -330, art: ART.S.teacher },
      ],
      pois: [
        { look: ['P', 5], title: 'A word from our teacher', ar: 'كلمة معلّمتنا', voice: '8-1', html: `
          <div class="letter">
            <p class="greet">Dear partners, hello from Kfarchima, Lebanon!</p>
            <p>My name is Mary Safadi, and I teach English at Collège Notre-Dame des Sœurs Antonines. I have been teaching for 22 years, mostly grades 7 to 12, and this is my first eTwinning project.</p>
            <p>Outside the classroom, like every Lebanese, I never say no to a good cup of coffee with friends.</p>
            <p>What do I hope WELNOVA brings? I hope our students will gain confidence in speaking English, make real friends in Ukraine, Bulgaria and Turkey, and discover that their ideas can change their own school. Together, we will design a future school where everyone feels included, safe and happy.</p>
            <p class="sig">Mary Safadi<small>English Department</small></p>
          </div>` },
        { look: ['N', 750, -380], voice: '1-1', title: 'Ahlan! I’m Anna', ar: 'أنا آنا', html: `
          <p>I’m the ghost of this old Lebanese house in Kfarchima, and I’ll be your guide.</p>
          <p>In every room I’ll point at something and tell you about it. Read each card, then the arch to the next room opens.</p>
          <p class="muted">Walk with W A S D or the arrow keys and drag to look. On a phone, your left thumb walks and your right thumb looks.</p>` },
        { look: ['W', 750, -360], voice: '1-2', title: 'What is WELNOVA?', ar: 'ويلنوفا', html: `
          <p><b>WELL</b> means well-being, happiness and a healthy school. <b>NOVA</b> means innovation and new beginnings.</p>
          <p>WELNOVA is an eTwinning project between schools in <b>Lebanon, Ukraine, Bulgaria and Turkey</b>. Students from all four countries work in mixed teams to design a happier, more inclusive, innovative and sustainable school.</p>` },
        { look: ['S', 750, -360], voice: '1-3', title: 'This is Week 1', ar: 'الأسبوع الأول', html: `
          <p>Week 1 runs from <b>23 to 29 November 2026</b>. Each school introduces:</p>
          <ul class="ticks"><li>its city</li><li>its school</li><li>its teacher</li><li>its parental consent forms</li></ul>
          <p class="muted">That’s exactly what this house shows. Follow me.</p>` },
      ],
    },
    {
      id: 'lebanon', en: 'Lebanon', ar: 'لبنان',
      decor: [
        { wall: 'N', at: 750, y: -330, w: 470, h: 640, html: ART.W.window },
        { wall: 'S', at: 750, y: -360, w: 700, h: 440, html: ART.W.ship },
      ],
      props: [
        { u: 300, v: 330, w: 300, h: 420, art: ART.S.cedarPot },
        { u: 1250, v: 1250, w: 200, h: 300, art: ART.S.plant },
        { u: 750, v: 750, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
      ],
      pois: [
        { look: ['P', 0], voice: '2-1', title: 'The cedar', ar: 'الأرزة', html: `
          <p>The green cedar tree stands in the middle of the Lebanese flag. Cedars grow high on Mount Lebanon, and some are thousands of years old.</p>
          <div class="four">
            <div><strong>Beirut</strong><span>our capital</span></div>
            <div><strong>Cedar</strong><span>our national symbol</span></div>
            <div><strong>Arabic</strong><span>with French and English spoken widely</span></div>
            <div><strong>10,452 km²</strong><span>a small country</span></div>
          </div>` },
        { look: ['N', 750, -330], voice: '2-2', title: 'Sea and mountains', ar: 'بحر وجبل', html: `
          <p>Lebanon sits on the eastern shore of the Mediterranean. Behind the coast, Mount Lebanon rises steeply.</p>
          <p>On a winter day you can swim in the sea in the morning and see snow on the mountains in the afternoon.</p>` },
        { look: ['S', 750, -360], voice: '2-3', title: 'Byblos and the alphabet', ar: 'جبيل', html: `
          <p>Byblos, north of Beirut, is one of the oldest cities in the world that people have lived in without a break.</p>
          <p>The Phoenicians who sailed from here used an alphabet that later shaped the Greek and Latin alphabets, the letters you are reading now.</p>` },
      ],
    },
    {
      id: 'kfarchima', en: 'Kfarchima', ar: 'كفرشيما',
      decor: [
        { wall: 'N', at: 750, y: -360, w: 700, h: 520, html: ART.W.map, txt: true },
        { wall: 'S', at: 750, y: -330, w: 470, h: 640, html: ART.W.window },
      ],
      props: [
        { u: 750, v: 750, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
        { u: 180, v: 1300, w: 200, h: 300, art: ART.S.plant },
        { u: 1320, v: 1300, w: 200, h: 300, art: ART.S.plant },
      ],
      pois: [
        { look: ['N', 750, -360], voice: '3-1', title: 'Where we live', ar: 'وين ساكنين', html: `
          <dl class="facts">
            <dt>Location</dt><dd>Baabda District, Mount Lebanon, southeast of Beirut and part of Greater Beirut</dd>
            <dt>Size</dt><dd>About 5 km², home to around 70,000 people</dd>
            <dt>Name</dt><dd>Also written Kfarshima, <span lang="ar">كفرشيما</span></dd>
          </dl>
          <iframe class="map" title="Map of Kfarchima, Lebanon" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=35.505%2C33.800%2C35.560%2C33.832&amp;layer=mapnik&amp;marker=33.8153%2C35.5333"></iframe>
          <p class="muted"><a href="https://www.google.com/maps/search/?api=1&amp;query=Kfarchima%2C%20Lebanon" target="_blank" rel="noopener">Open in Google Maps</a></p>` },
        { look: ['S', 750, -330], voice: '3-2', title: 'The view from our hills', ar: 'المنظر', html: `
          <p>Kfarchima sits on the first hills above Beirut. From the rooftops you can see the Mediterranean, and the climate is mild most of the year.</p>
          <p>Our neighbours are Hadath, Choueifat, Baabda, and Bsous, which has a museum about Lebanon’s old silk industry.</p>` },
      ],
    },
    {
      id: 'history', en: 'History', ar: 'تاريخ',
      decor: [
        { wall: 'N', at: 430, y: -370, w: 360, h: 440, html: ART.W.sepia('Old Kfarchima'), txt: true },
        { wall: 'N', at: 1070, y: -370, w: 360, h: 440, html: ART.W.sepia('Houses on the hill'), txt: true },
      ],
      props: [
        { u: 230, v: 230, w: 360, h: 520, art: ART.S.bookshelf },
        { u: 1120, v: 1230, w: 460, h: 330, art: ART.S.crafts },
        { u: 750, v: 750, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
      ],
      pois: [
        { look: ['N', 750, -370], voice: '4-1', title: 'A town with a long memory', ar: 'ذاكرة طويلة', html: `
          <p>Many civilizations passed through these hills, and each left something behind. Today most of the old traces sit under modern buildings.</p>
          <p>Christian and Muslim families live side by side in Kfarchima, and the town has seven churches from different traditions.</p>` },
        { look: ['P', 0], voice: '4-2', title: 'Writers and thinkers', ar: 'كتّاب ومفكّرون', html: `
          <p><b>Saleem Takla</b>, born in Kfarchima, co-founded <i>Al-Ahram</i> in Egypt, one of the best-known newspapers in the Arab world.</p>
          <p><b>Shibli Shumayyil</b>, a doctor and philosopher, also came from here, and so did the poet <b>Ilyas Farhat</b>.</p>` },
        { look: ['P', 1], voice: '4-3', title: 'Made in Kfarchima', ar: 'صُنع هنا', html: `
          <p>Kfarchima is a working town. Its factories make ceramics, paper and cardboard, dairy products, sweets, marble and soap.</p>
          <p class="muted">Many of these end up in homes all over Lebanon.</p>` },
      ],
    },
    {
      id: 'music', en: 'Music', ar: 'موسيقى',
      decor: [
        { wall: 'N', at: 750, y: -420, w: 900, h: 300, html: ART.W.records },
      ],
      props: [
        { u: 1280, v: 1220, w: 320, h: 360, art: ART.S.radio },
        { u: 380, v: 330, w: 300, h: 460, art: ART.S.oud },
        { u: 1080, v: 330, w: 220, h: 300, art: ART.S.drum },
      ],
      pois: [
        { look: ['P', 0], voice: '5-1', title: 'A town that sings', ar: 'بلدة تغنّي', html: `
          <p>Ask anyone in Lebanon about Kfarchima and they will name a singer. All of these artists come from here:</p>
          <ul class="names">
            <li><b>Philemon Wehbe</b><span>composer who wrote songs for Fairouz</span></li>
            <li><b>Majida El Roumi</b><span>one of the best-known voices in the Arab world</span></li>
            <li><b>Melhem Barakat</b><span>singer and stage actor</span></li>
            <li><b>Issam Rajji</b><span>worked with the Rahbani brothers</span></li>
            <li><b>Marie Sleiman</b><span>singer</span></li>
          </ul>` },
        { look: ['P', 1], voice: '5-2', title: 'Play the oud', ar: 'العود', html: `
          <p>The oud is the king of Arabic instruments. Arabic music uses scales called <b>maqamat</b>. Here is <b>maqam Hijaz</b>: tap a string or play a phrase.</p>
          <div class="oud"><div class="strings" data-strings>${'<span></span>'.repeat(8)}</div><button type="button" class="act red" data-play>Play a phrase</button></div>
          <p class="notes" data-notes></p>` },
        { look: ['P', 2], voice: '5-3', title: 'The derbakeh', ar: 'الدربكة', html: `
          <p>The derbakeh is a goblet-shaped drum. The deep sound in the middle is called <b>dum</b>, the sharp sound at the edge is <b>tek</b>.</p>
          <p>Try the most common Lebanese rhythm, <b>maqsoum</b>: dum tek – tek dum – tek –.</p>
          <p class="drumrow"><button type="button" class="act" data-dum>Dum</button> <button type="button" class="act" data-tek>Tek</button> <button type="button" class="act red" data-rhythm>Play maqsoum</button></p>` },
      ],
    },
    {
      id: 'kitchen', en: 'Kitchen', ar: 'المطبخ',
      decor: [
        { wall: 'N', at: 750, y: -430, w: 1100, h: 300, html: ART.W.jars, txt: true },
      ],
      props: [
        { u: 750, v: 700, w: 560, h: 300, art: ART.S.mezze },
        { u: 260, v: 1250, w: 260, h: 260, art: ART.S.rakweh },
        { u: 1300, v: 1250, w: 200, h: 300, art: ART.S.plant },
        { u: 750, v: 700, w: 120, h: 260, y: -H + 130, art: ART.S.lantern },
      ],
      pois: [
        { look: ['P', 0], voice: '6-1', title: 'Mezze: many small plates', ar: 'مازة', html: `
          <p>A Lebanese meal is shared. The table fills with small dishes and everyone takes a little of each. Tap a plate to taste it.</p>
          <div class="plates">
            <button type="button" class="plate" data-plate><span class="fr"><span lang="ar">منقوشة</span><b>Manakish</b></span><span class="bk">Flatbread with za’atar and olive oil. Breakfast for most of Lebanon.</span></button>
            <button type="button" class="plate" data-plate><span class="fr"><span lang="ar">تبولة</span><b>Tabbouleh</b></span><span class="bk">Parsley, tomato, bulgur and a lot of lemon.</span></button>
            <button type="button" class="plate" data-plate><span class="fr"><span lang="ar">حمص</span><b>Hummus</b></span><span class="bk">Chickpeas and tahini, shared with bread at almost every meal.</span></button>
            <button type="button" class="plate" data-plate><span class="fr"><span lang="ar">كنافة</span><b>Knefeh</b></span><span class="bk">Warm sweet cheese pastry with syrup, often in a sesame bun.</span></button>
          </div>` },
        { look: ['N', 750, -430], voice: '6-2', title: 'The spice shelf', ar: 'رفّ البهارات', html: `
          <p>Every Lebanese kitchen has jars like these:</p>
          <dl class="facts">
            <dt lang="ar">زعتر</dt><dd><b>Za’atar</b>: wild thyme with sesame and sumac, for manakish</dd>
            <dt lang="ar">سماق</dt><dd><b>Sumac</b>: a sour red spice sprinkled on salads</dd>
            <dt lang="ar">دبس</dt><dd><b>Dibs</b>: thick grape or carob molasses</dd>
            <dt lang="ar">برغل</dt><dd><b>Bulgur</b>: cracked wheat, for tabbouleh and kibbeh</dd>
          </dl>` },
        { look: ['P', 1], voice: '6-3', title: 'A cup of welcome', ar: 'قهوة', html: `
          <p>Lebanese coffee is boiled in a small pot called a <b>rakweh</b>, often with cardamom, and served in tiny cups.</p>
          <p>Offering coffee to a guest is how Lebanese people say welcome.</p>
          <p class="muted">Question for our partners: what do you offer a guest in Ukraine, Bulgaria and Turkey?</p>` },
      ],
    },
    {
      id: 'school', en: 'Our school', ar: 'مدرستنا',
      decor: [
        { wall: 'N', at: 750, y: -390, w: 1000, h: 420, html: ART.W.chalkboard, txt: true },
        { wall: 'S', at: 750, y: -370, w: 1200, h: 380, html: ART.W.photoFrames, txt: true },
      ],
      props: [
        { u: 480, v: 650, w: 420, h: 330, art: ART.S.desk },
        { u: 1020, v: 650, w: 420, h: 330, art: ART.S.desk },
        { u: 1300, v: 1220, w: 260, h: 300, art: ART.S.schoolbag },
      ],
      pois: [
        { look: ['N', 750, -390], voice: '7-1', title: 'Collège Notre Dame des Sœurs Antonines', ar: 'مدرستنا', html: `
          <p>Our school in Kfarchima, also called Antonines Sisters High School.</p>
          <dl class="facts">
            <dt>Founded by</dt><dd>The Congregation of the Antonine Sisters, a Lebanese order that runs schools across the country</dd>
            <dt>Levels</dt><dd>Preschool to secondary</dd>
            <dt>Founded in</dt><dd>${T('[year]')}</dd>
            <dt>Students</dt><dd>About ${T('[number]')}</dd>
            <dt>Languages</dt><dd>${T('[Arabic, French, English]')}</dd>
          </dl>` },
        { look: ['P', 0], voice: '7-2', title: 'What we learn here', ar: 'قيمنا', html: `
          <p>The school puts moral and spiritual growth alongside academic learning.</p>
          <p>There are clubs, activities and field trips. In 2023, 73 students from Grades 9 and 12 visited a national institution to learn how it supports Lebanon’s economy.</p>
          <p class="muted">A school app sends families news, timetables, homework and announcements.</p>` },
        { look: ['S', 750, -370], voice: '7-3', title: 'Inside the school', ar: 'جولة', html: `
          <p>Photos of the building, a classroom and the courtyard go here.</p>
          <p>${T('[Add the photos]')}</p>
          <p class="muted">All photos show spaces and hands at work, never students’ faces.</p>` },
      ],
    },
    {
      id: 'teacher', en: 'Consent', ar: 'موافقة الأهل',
      decor: [
        { wall: 'N', at: 750, y: -330, w: 470, h: 640, html: ART.W.window },
      ],
      props: [
        { u: 750, v: 560, w: 520, h: 360, art: ART.S.teacherDesk },
        { u: 1250, v: 1230, w: 300, h: 300, art: ART.S.forms },
        { u: 220, v: 230, w: 360, h: 520, art: ART.S.bookshelf },
      ],
      pois: [
        { look: ['P', 1], title: 'Parental consent', ar: 'موافقة الأهل', html: `
          <p>Every student joins with written permission from their parents, on a form written in English.</p>
          <ol class="process">
            <li><b>Sent home</b>Parents receive the form with the project’s aims.</li>
            <li><b>Signed</b>They approve taking part and the use of work on TwinSpace.</li>
            <li><b>Hidden</b>Surnames, signatures and contact details are covered.</li>
            <li><b>Uploaded</b>Forms go to TwinSpace with only the teacher and school name.</li>
          </ol>
          <p class="tally"><b>${T('[X]')} / 10</b> forms collected</p>` },
      ],
    },
    {
      id: 'terrace', en: 'Terrace', ar: 'السطح', terrace: true,
      decor: [
        { wall: 'N', at: 750, y: -500, w: 1400, h: 200, html: ART.S.bunting },
      ],
      props: [
        { u: 750, v: 480, w: 420, h: 420, art: ART.S.schoolModel },
        { u: 420, v: 1180, w: 520, h: 420, art: ART.S.students },
        { u: 170, v: 170, w: 200, h: 300, art: ART.S.plant },
        { u: 1330, v: 170, w: 200, h: 300, art: ART.S.plant },
        { u: 1330, v: 1330, w: 200, h: 300, art: ART.S.plant },
      ],
      pois: [
        { look: ['P', 1], title: 'Our ten', ar: 'فريقنا', html: `
          <p>Ten students from our school join the four international teams, two or three in each.</p>
          <div class="roster">${Array.from({ length: 10 }, () => `<span>${T('[Name]')}</span>`).join('')}</div>` },
        { look: ['P', 0], title: 'Our school in 3D', ar: 'مدرستنا', html: `
          <p>This is our real campus in Kfarchima as a 3D model: the main building with its two rotundas, the chapel, the classroom wings, the gate and the sports court.</p>
          <p><button type="button" class="act red" data-ar>Open it and place it on your table</button></p>
          <p>In WELNOVA, four international teams will design the floors of a future school:</p>
          <ol class="floors">
            <li class="c1">Inclusion &amp; Accessibility</li><li class="c2">Anti-Bullying &amp; Well-being</li>
            <li class="c3">Digital Learning &amp; Innovation</li><li class="c4">Environment &amp; Sustainability</li>
          </ol>` },
        { look: ['N', 750, -500], voice: '9-3', title: 'Ahlan wa sahlan', ar: 'أهلا وسهلا', html: `
          <p class="big-ar" lang="ar">أهلا وسهلا</p>
          <p>Welcome, friends from <b>Ukraine, Bulgaria and Turkey</b>. We can’t wait to meet you and design our future school together.</p>
          <p class="muted">You’ve seen the whole house. Walk around as much as you like, or tap me to hear any room again.</p>` },
      ],
    },
  ];
})();

/* Length in seconds of each voice-over in audio/, by file name. */
window.BAYT_VOICE = {"1-1": 30.5, "1-2": 32.7, "1-3": 21.0, "2-1": 32.7, "2-2": 20.4, "2-3": 23.2, "3-1": 24.2, "3-2": 23.5, "4-1": 28.4, "4-2": 21.6, "4-3": 20.8, "5-1": 32.0, "5-2": 17.8, "5-3": 19.7, "6-1": 49.3, "6-2": 27.1, "6-3": 26.5, "7-1": 34.2, "7-2": 31.4, "7-3": 15.0, "9-3": 21.5, "8-1": 53.6};
