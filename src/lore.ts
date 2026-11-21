import type { TeamMeta } from './types'

export const TEAM_META: Record<string, TeamMeta> = {
  'tpa-2012': {
    host: 'Worlds 2012 · Los Ángeles',
    seed: 'Campeón LMS / wildcard de Taiwán',
    record: 'Campeón · 11-2 en el torneo',
    path: 'Grupos 1º · SF Moscow Five 2-0 · Final Azubu Frost 3-1',
    story:
      'El milagro de Taiwán. Un wildcard destrozó a Corea y a Europa y levantó el único Worlds de la región. El Orianna de Toyz se volvió mito.',
    honors: ['Campeón del Mundo', 'Primer título de un wildcard', 'Final 3-1 vs Azubu Frost'],
    players: {
      Stanley: { note: 'Ancla de top en un meta de Irelia y Jayce. No se rompió contra Frost.' },
      Lilballz: { note: 'Jungla sucio y oportunista. Acompañó cada invade que Toyz pidió.' },
      Toyz: {
        note: 'El cerebro del título. Orianna, Anivia y el control de mapa más limpio de S2.',
        award: 'Carry del torneo',
      },
      BeBe: { note: 'ADC frío en la final. Cerró teamfights cuando Azubu Frost apretó.' },
      MiSTakE: { note: 'Shotcaller silencioso. La visión y los engages de Sona/Alistar ganaron series.' },
    },
  },
  'skt-2013': {
    host: 'Worlds 2013 · Los Ángeles',
    seed: '1º de Corea · SK Telecom T1',
    record: 'Campeón · Final 3-0',
    path: 'Grupos 1º · QF Lemondogs 2-0 · SF Najin 3-2 · Final Royal Club 3-0',
    story:
      'Nace la dinastía. Faker convierte el mid en un 1v9 educativo y SKT barre a Royal Club en la final. El Zed contra Ryu sigue en todos los montajes.',
    honors: ['Campeón del Mundo', 'Primer título de Faker', 'Final 3-0 vs Royal Club'],
    players: {
      Impact: { note: 'Top sólido que dejó a Faker y Piglet ser el show. Shen y Renekton de libro.' },
      bengi: { note: 'El jungla que juega para el mid. Visión, covers y el sacrifício que hace dinastías.' },
      Faker: {
        note: 'Debutó en Worlds y se fue campeón. El Zed vs Ryu y el Gragas/Ahri de la final lo coronaron.',
        award: 'MVP de Worlds',
      },
      Piglet: { note: 'ADC agresivo, a veces demasiado. En la final sí cerró las fights con Corki y Caitlyn.' },
      PoohManDu: { note: 'Support clásico de S3: Thresh y Zyra para que Faker cazara.' },
    },
  },
  'royal-2013': {
    host: 'Worlds 2013 · Los Ángeles',
    seed: '1º de China · Royal Club',
    record: 'Subcampeón · Final 0-3',
    path: 'Grupos 1º · QF OMG 2-1 · SF Fnatic 3-1 · Final SKT 0-3',
    story:
      'China llega a su primera final. Uzi ya era un problema para todo el mapa, pero SKT no dejó que el bot lane decidiera.',
    honors: ['Subcampeón', 'Primera final de la LPL', 'Uzi all-pro'],
    players: {
      GodLike: { note: 'Top funcional. Aguantó el side para que Uzi hipercarreara.' },
      Lucky: { note: 'Jungla de pressure. Menos limpio que bengi cuando la serie se puso seria.' },
      Wh1t3zZ: { note: 'Mid correcto, pero le tocó el Faker de 2013. Sobrevivió más de lo que lució.' },
      Uzi: {
        note: 'Primera final de Worlds. Ya era el ADC más temido de China; SKT lo apagó en tres mapas.',
        award: 'Estrella ofensiva',
      },
      Tabe: { note: 'Shotcaller del equipo. Thresh de élite; no bastó contra la macro de SKT.' },
    },
  },
  'ssw-2014': {
    host: 'Worlds 2014 · Seúl',
    seed: '2º de Corea · Samsung White',
    record: 'Campeón · 16-2 · Final 3-0',
    path: 'Grupos 1º · QF Dark Passage 3-0 · SF Samsung Blue 3-0 · Final Star Horn 3-0',
    story:
      'El roster que muchos siguen llamando el más completo de la historia. DanDy en Rengar, Mata como cerebro, Imp imparable. White no perdió ni un Bo5.',
    honors: [
      'Campeón del Mundo',
      '16-2 · Bo5 9-0',
      'Final 3-0',
      'Derrotó a su sister team en semis',
      'El más completo de la era clásica',
    ],
    players: {
      Looper: {
        note: 'Maokai y Rumble de laboratorio. El top que no intó una fight en todo el knockout y se llevó el MVP de la final.',
        award: 'MVP de la final',
      },
      DanDy: {
        note: 'Rengar que asustaba al abrir el mapa. El jungla más dominante de Worlds 2014: tempo, invasión y cierre.',
        award: 'Jungla del torneo',
      },
      PawN: {
        note: 'El mid del Worlds. Orianna, Yasuo y Talon a un nivel que aquel año se discutía por encima de Faker.',
      },
      Imp: {
        note: 'ADC de ejecución limpia. Twitch y Lucian para cerrar las fights que Mata armaba; no perdió un Bo5.',
      },
      Mata: {
        note: 'El mejor support del mundo aquel año. Shotcall, visión y Thresh que partían series. El cerebro del 9-0.',
        award: 'Cerebro del título',
      },
    },
  },
  'ssb-2014': {
    host: 'Worlds 2014 · Seúl',
    seed: '1º de Corea · Samsung Blue',
    record: 'Semifinal · 0-3 vs White',
    path: 'Grupos 1º · QF 3-0 · SF Samsung White 0-3',
    story:
      'El sister team. Deft ya era un ADC de élite y Spirit un jungla mecánico, pero White era un muro táctico. El 0-3 duele todavía.',
    honors: ['Semifinalista', '1º de grupos', 'Deft all-pro'],
    players: {
      Acorn: { note: 'Top estable de tanks. No encontró hueco contra Looper.' },
      Spirit: { note: 'Lee Sin y Elise de highlight. Más flashy que DanDy, menos decisivo en la serie.' },
      dade: { note: 'Mid agresivo, Yasuo incluido. Blue apostó a la mecánica y perdió el macro.' },
      Deft: {
        note: 'Breakout global. Kalista y Lucian de otro planeta; no bastó sin el mapa a favor.',
        award: 'ADC revelación',
      },
      Heart: { note: 'Support limpio. A la sombra de Mata en la semifinal más extraña de Worlds.' },
    },
  },
  'shrc-2014': {
    host: 'Worlds 2014 · Seúl',
    seed: '2º de China · Star Horn Royal Club',
    record: 'Subcampeón · Final 0-3',
    path: 'Grupos 1º · QF EDG 3-2 · SF OMG 3-2 · Final Samsung White 0-3',
    story:
      'Uzi otra vez en la final. inSec firmó kicks de Lee Sin para la historia, pero Samsung White no dejó que el 2v2 de bot decidiera un mapa.',
    honors: ['Subcampeón', 'Uzi segunda final', 'inSec highlight reel'],
    players: {
      Cola: { note: 'Top de Rumble y Nautilus. Aguantó sides difíciles contra Looper.' },
      inSec: {
        note: 'El kick que lleva su nombre. Lee Sin de exhibición en cuartos y semis.',
        award: 'Jugada del torneo',
      },
      Corn: { note: 'Mid de Yasuo y TF. Aportó caos; White lo castigó en la final.' },
      Uzi: {
        note: 'Segunda final consecutiva. Lucian/Twitch hipercarry; otra vez se cruzó con un roster perfecto.',
        award: 'ADC del torneo',
      },
      Zero: { note: 'Support de Uzi. Nami y Thresh para que el ADC tirara del carro.' },
    },
  },
  'edg-2014': {
    host: 'Worlds 2014 · Seúl',
    seed: '1º de China · Edward Gaming',
    record: 'Cuartos · 2-3 vs Star Horn',
    path: 'Grupos 1º · QF Star Horn Royal Club 2-3',
    story:
      'El primer seed chino llegó como favorito de grupos y se quedó en cuartos. Clearlove dominaba el mapa hasta que Uzi e inSec les partieron la serie.',
    honors: ['Cuartos de final', '1º de grupos', 'Favoritos caídos'],
    players: {
      Koro1: { note: 'Top agresivo de Rumble. Bien en grupos, más blando en el Bo5.' },
      Clearlove: {
        note: 'El mejor jungla de China. Controló grupos; en cuartos le ganaron el tempo.',
        award: 'Carry de grupos',
      },
      U: { note: 'Mid de Orianna y Zed. Sólido, sin el pico de PawN o Faker.' },
      NaMei: { note: 'ADC de Lucian. No pudo seguir el ritmo de Uzi en el 2v2.' },
      FZZF: { note: 'Support clásico. Thresh correcto, sin el shotcall de Mata o Tabe.' },
    },
  },
  'skt-2015': {
    host: 'Worlds 2015 · Europa (final en Berlín)',
    seed: '1º LCK · SK Telecom T1',
    record: 'Campeón · Final 3-1 vs KOO',
    path: 'Grupos 1º · QF AHQ 3-0 · SF OG 3-0 · Final KOO Tigers 3-1',
    story:
      'El segundo anillo. Marin se volvió un monstruo de top carry (Lulu, Fizz, Gnar) y Faker cerró el mid con Azir. KOO apretó la final, SKT no la soltó.',
    honors: ['Campeón del Mundo', 'Segundo título de Faker', 'Final 3-1 vs KOO'],
    players: {
      Marin: {
        note: 'Top carry del torneo. Lulu y Fizz que partían el mapa antes del 20.',
        award: 'Top del torneo',
      },
      bengi: { note: 'Otra vez el jungla perfecto para Faker. Covers, contrapressure y cero ego.' },
      Faker: {
        note: 'Azir, LeBlanc y Viktor. Menos highlight que 2013, más control absoluto.',
        award: 'MVP de la final',
      },
      Bang: { note: 'ADC de Kalista y Sivir. El más limpio del bot lane coreano aquel año.' },
      Wolf: { note: 'Alistar y Janna de élite. Emparejó a Bang y apagó a Pray en momentos clave.' },
    },
  },
  'koo-2015': {
    host: 'Worlds 2015 · Europa',
    seed: '2º LCK · KOO Tigers',
    record: 'Subcampeón · Final 1-3',
    path: 'Grupos 1º · QF Flash Wolves 3-1 · SF Fnatic 3-0 · Final SKT 1-3',
    story:
      'Smeb fue el mejor top del mundo y KOO destrozó a Fnatic 3-0 en semis. En la final, Marin y Faker tenían respuesta para todo.',
    honors: ['Subcampeón', '3-0 a Fnatic', 'Smeb all-world'],
    players: {
      Smeb: {
        note: 'El terror de la toplane. Rumble, Fizz y Gnar. Mejor top del año; se cruzó con Marin.',
        award: 'Top del año',
      },
      Hojin: { note: 'Jungla de sistema. Menos flashy que bengi, suficiente para que Smeb y Pray brillaran.' },
      Kuro: { note: 'Mid de control. Azir sólido; Faker fue un techo distinto.' },
      Pray: { note: 'ADC de élite junto a Gorilla. El 2v2 más limpio de Corea junto al de SKT.' },
      Gorilla: { note: 'Support de Alistar/Janna. Shotcall de bot que casi gana un Worlds.' },
    },
  },
  'fnc-2015': {
    host: 'Worlds 2015 · Europa',
    seed: '1º EU LCS · Fnatic',
    record: 'Semifinal · 0-3 vs KOO',
    path: 'Grupos 1º · QF EDG 3-0 · SF KOO Tigers 0-3',
    story:
      'El mejor Fnatic de la década. Huni y Reignover asustaron a China en cuartos (3-0 a EDG) y se toparon con el muro de Smeb. Rekkles y YellOwStaR fueron el alma de Europa.',
    honors: ['Semifinalista', '3-0 a EDG', 'Mejor EU del año'],
    players: {
      Huni: { note: 'Top caótico y brillante. Fizz y Rumble que o ganaban el mapa o lo incendían.' },
      Reignover: {
        note: 'El mejor jungla de Occidente en 2015. Tempo, ganks y el socio perfecto de Huni.',
        award: 'Jungla de Occidente',
      },
      Febiven: { note: 'Mid de Azir y Viktor. Muy alto nivel; Kuro y Faker estaban un peldaño arriba.' },
      Rekkles: { note: 'ADC de consistencia. Sivir y Kalista para cerrar fights que YellOwStaR armaba.' },
      YellOwStaR: {
        note: 'Capitán de Europa. Shotcall, Alistar y la última gran gira de un support que definió Fnatic.',
        award: 'Capitán',
      },
    },
  },
  'skt-2016': {
    host: 'Worlds 2016 · EE.UU. (final en San Francisco)',
    seed: '1º LCK · SK Telecom T1',
    record: 'Campeón · Final 3-2 vs SSG',
    path: 'Grupos 1º · QF RNG 3-1 · SF ROX 3-2 · Final Samsung Galaxy 3-2',
    story:
      'El threepeat. La semifinal contra ROX es de las mejores series de la historia. Faker, Bang y Wolf cerraron el anillo más sufrido: 3-2 en semis y 3-2 en la final.',
    honors: ['Campeón del Mundo', 'Tercer título seguido', 'Final 3-2', 'SF 3-2 vs ROX'],
    players: {
      Duke: { note: 'Top de Maokai y Poppy. Menos lucido que Marin, imprescindible en el 5v5 largo.' },
      bengi: {
        note: 'Tercer anillo. El jungla que apaga estrellas: Peanut en semis, Ambition en la final.',
        award: 'Tercer anillo',
      },
      Faker: {
        note: 'Viktor, Azir y Syndra. No fue un 1v9: fue el mid que nunca perdió el hilo de una serie de 5.',
        award: 'MVP de la final',
      },
      Bang: { note: 'Jhin y Caitlyn de francotirador. En mapas largos fue el ADC más limpio del mundo.' },
      Wolf: { note: 'Nami, Karma, Bard. El support que sostiene un threepeat sin pedir el foco.' },
    },
  },
  'ssg-2016': {
    host: 'Worlds 2016 · EE.UU.',
    seed: '2º LCK · Samsung Galaxy',
    record: 'Subcampeón · Final 2-3',
    path: 'Grupos 1º · QF · SF H2K 3-0 · Final SKT 2-3',
    story:
      'La primera final de Ruler. Samsung tuvo a SKT contra las cuerdas (2-2) y se quedó a un mapa del anillo. CoreJJ ya era un support de final.',
    honors: ['Subcampeón', 'Final 2-3 vs SKT', 'Ruler breakout'],
    players: {
      CuVee: { note: 'Top de tanks. Aguantó a Duke; no encontró el side que ganara el mapa 5.' },
      Ambition: { note: 'Veterano que leyó el parche. Menos tempo que bengi en los mapas decisivos.' },
      Crown: { note: 'Mid de Viktor y Cassiopeia. Muy alto nivel; Faker cerró mejor el mapa 5.' },
      Ruler: {
        note: 'Primera final. Jhin/Caitlyn de otro mundo. El anillo tendría que esperar un año.',
        award: 'ADC revelación',
      },
      CoreJJ: { note: 'Karma y Nami de élite. Ya se veía el support que levantaría 2017.' },
    },
  },
  'rox-2016': {
    host: 'Worlds 2016 · EE.UU.',
    seed: '1º de grupos / LCK · ROX Tigers',
    record: 'Semifinal · 2-3 vs SKT',
    path: 'Grupos 1º · QF 3-0 · SF SKT 2-3',
    story:
      'Smeb, Peanut, Kuro, Pray, Gorilla. La serie de semis contra SKT es folklore: 5 mapas, throws, outplays y un mapa 5 que SKT robó. Muchos la tienen como la mejor de Worlds.',
    honors: ['Semifinalista', 'Mejor serie de Worlds 2016', 'Smeb all-world'],
    players: {
      Smeb: {
        note: 'Ryze, Fizz, Irelia. El top más asustante del torneo. Un mapa 5 le negó el anillo.',
        award: 'Top del torneo',
      },
      Peanut: { note: 'Lee Sin y Elise a máxima velocidad. El contrapunto agresivo a bengi.' },
      Kuro: { note: 'Mid de control. En aquella serie de 5 fue el ancla que casi basta.' },
      Pray: { note: 'ADC de Jhin y Caitlyn. El 2v2 con Gorilla igualó a Bang/Wolf.' },
      Gorilla: { note: 'Otra semifinal enorme. Shotcall de bot que tuvo a SKT contra la pared.' },
    },
  },
  'h2k-2016': {
    host: 'Worlds 2016 · EE.UU.',
    seed: '3º EU LCS · H2K',
    record: 'Semifinal · 0-3 vs SSG',
    path: 'Grupos 2º · QF Albus NoX 3-1 · SF Samsung Galaxy 0-3',
    story:
      'El milagro europeo. Un 3er seed de EU llegó a semis con Jankos, FORG1VEN y Odoamne. Samsung Galaxy los apagó 0-3, pero el camino sigue siendo el orgullo de aquella H2K.',
    honors: ['Semifinalista', 'Mejor EU 2016', 'Cinderella run'],
    players: {
      Odoamne: { note: 'Top de Poppy y Maokai. El tanque que hizo creíble el run de H2K.' },
      Jankos: {
        note: 'Jungla de tempo. Ganks que ganaron cuartos; en semis SSG no le dio mapa.',
        award: 'Motor del run',
      },
      Ryu: { note: 'Mid veterano. Controló grupos y cuartos; Crown lo superó en la SF.' },
      FORG1VEN: { note: 'ADC mecánico, laning asfixiante. El 2v2 más temido de Occidente aquel año.' },
      Vander: { note: 'Support de Nami y Karma. Limpio, sin el pico de CoreJJ o Wolf.' },
    },
  },
  'ssg-2017': {
    host: 'Worlds 2017 · China (final en Pekín)',
    seed: '2º LCK · Samsung Galaxy',
    record: 'Campeón · Final 3-0 vs SKT',
    path: 'Grupos 1º · QF Longzhu 3-0 · SF RNG 3-1 · Final SKT 3-0',
    story:
      'El fin de la dinastía. Samsung Galaxy, con el mismo núcleo de 2016, barrió a SKT 3-0 en Pekín. Ruler y CoreJJ firmaron la final más limpia contra el trono.',
    honors: ['Campeón del Mundo', 'Final 3-0 vs SKT', 'Fin del threepeat'],
    players: {
      CuVee: { note: 'Gnar y Maokai de final. Esta vez sí cerró los sides que en 2016 se le escaparon.' },
      Ambition: {
        note: 'Veterano campeón. Sejuani y Zac para apagar a Peanut y Faker.',
        award: 'Jungla campeón',
      },
      Crown: { note: 'Azir y Orianna de control. En la final no dejó que Faker encontrara el 1v9.' },
      Ruler: {
        note: 'Xayah y Kog\'Maw de otro planeta. El ADC que esperó un año y cobró el anillo.',
        award: 'MVP de la final',
      },
      CoreJJ: {
        note: 'Rakan legendario. El support que ganó la final y luego se iría a Occidente como campeón.',
        award: 'Support del torneo',
      },
    },
  },
  'skt-2017': {
    host: 'Worlds 2017 · China',
    seed: '1º LCK · SK Telecom T1',
    record: 'Subcampeón · Final 0-3',
    path: 'Grupos 1º · QF Misfits 3-2 · SF RNG 3-2 · Final Samsung 0-3',
    story:
      'El primer fracaso de Faker en una final. Huni y Peanut aportaron caos, Misfits les robó dos mapas en cuartos, y Samsung Galaxy los barrió en Pekín. El fin de una era.',
    honors: ['Subcampeón', 'Cuartos 3-2 vs Misfits', 'Fin de la dinastía'],
    players: {
      Huni: { note: 'Top agresivo. Fiora y Gnar que o abrían el mapa o lo rompían. En la final no funcionó.' },
      Peanut: { note: 'Jungla de highlights. Menos sistema que Ambition cuando la serie se volvió de control.' },
      Faker: {
        note: 'Cuarta final. Azir y Ryze a gran nivel; el 0-3 duele porque el equipo no le dio el mapa.',
        award: 'Capitán',
      },
      Bang: { note: 'Xayah y Twitch correctos. Ruler fue claramente el ADC de aquella final.' },
      Wolf: { note: 'Tercera final. Rakan y Janna; CoreJJ le ganó el 2v2 del siglo.' },
    },
  },
  'rng-2017': {
    host: 'Worlds 2017 · China',
    seed: '1º LPL · Royal Never Give Up',
    record: 'Semifinal · 2-3 vs SKT',
    path: 'Grupos 1º · QF FNC 3-1 · SF SKT 2-3',
    story:
      'Uzi, Xiaohu y Ming. China soñó con el anillo en casa y se quedó a un mapa de la final: SKT ganó 3-2 una semifinal brutal. El mejor RNG de Uzi en Worlds.',
    honors: ['Semifinalista', 'SF 2-3 vs SKT', '1º LPL'],
    players: {
      Letme: { note: 'Top de Gnar y Maokai. Ancla para que Uzi recibiera todos los recursos.' },
      Mlxg: { note: 'Jungla agresivo. Jarvan y Sejuani; en el mapa 5 SKT leyó mejor los smites.' },
      Xiaohu: { note: 'Mid de Azir y Corki. Muy alto nivel; Faker cerró mejor los mapas largos.' },
      Uzi: {
        note: 'Xayah y Kog\'Maw hipercarry. Estuvo a un mapa de su final más cercana. Nunca se le olvidó.',
        award: 'ADC del torneo',
      },
      Ming: { note: 'Rakan de élite. El socio de Uzi en el 2v2 más asustante de la LPL.' },
    },
  },
  'ig-2018': {
    host: 'Worlds 2018 · Corea (final en Incheon)',
    seed: '1º LPL · Invictus Gaming',
    record: 'Campeón · Final 3-0 vs Fnatic',
    path: 'Grupos 1º · QF KT 3-2 · SF G2 3-0 · Final Fnatic 3-0',
    story:
      'El primer anillo de la LPL. TheShy destrozó toplanes, Rookie cargó el mid y JackeyLove, con 18 años, cerró Incheon. El 3-2 a KT en cuartos fue el susto; la final fue un paseo.',
    honors: ['Campeón del Mundo', 'Primer título LPL', 'Final 3-0', 'QF 3-2 vs KT'],
    players: {
      TheShy: {
        note: 'Aatrox, Camille, Urgot. El top más asustante de Worlds 2018. Partió lanes y series.',
        award: 'Top del torneo',
      },
      Ning: { note: 'Xin Zhao y Nocturne de pressure. El jungla que soltó a TheShy y Rookie.' },
      Rookie: {
        note: 'LeBlanc y Akali de otro planeta. El mid que ganó el anillo que Faker no levantó ese año.',
        award: 'MVP de la final',
      },
      JackeyLove: { note: 'ADC de 18 años campeón. Kai\'Sa y Xayah con sangre fría de veterano.' },
      Baolan: { note: 'Tahm Kench y Rakan. El support que no dejó que Fnatic encontrara el engage.' },
    },
  },
  'fnc-2018': {
    host: 'Worlds 2018 · Corea',
    seed: '1º EU LCS · Fnatic',
    record: 'Subcampeón · Final 0-3',
    path: 'Grupos 1º · QF EDG 3-1 · SF Cloud9 3-0 · Final IG 0-3',
    story:
      'Caps y Rekkles llevaron a Europa a su primera final desde 2011. Cloud9 cayó 3-0 en semis y en Incheon Invictus Gaming no perdonó. El techo de aquel Fnatic.',
    honors: ['Subcampeón', 'Primera final EU desde 2011', '3-0 a C9'],
    players: {
      Bwipo: { note: 'Top de Aatrox y Camille. Compitió con TheShy más de lo que el 0-3 sugiere.' },
      Broxah: { note: 'Jungla de sistema. Xin Zhao limpio; Ning tuvo más mapa en la final.' },
      Caps: {
        note: 'LeBlanc y Akali de élite. El mid de Europa. Rookie fue el único que lo apagó.',
        award: 'Mid de Occidente',
      },
      Rekkles: { note: 'Kai\'Sa y Xayah de finalista. Consistente; JackeyLove jugó más suelto.' },
      Hylissang: { note: 'Alistar loco. El support que hace highlights y a veces también throws.' },
    },
  },
  'c9-2018': {
    host: 'Worlds 2018 · Corea',
    seed: '3º NA LCS · Cloud9 (Play-In)',
    record: 'Semifinal · 0-3 vs Fnatic',
    path: 'Play-In · Grupos 2º · QF Afreeca 3-0 · SF Fnatic 0-3',
    story:
      'El Cinderella de Norteamérica. Salieron de Play-In, ganaron su grupo de la muerte y barrieron a Afreeca. Fnatic los paró en semis, pero el run de Jensen y Sneaky sigue siendo el orgullo de C9.',
    honors: ['Semifinalista', 'Desde Play-In', 'Mejor NA de la década'],
    players: {
      Licorice: { note: 'Top de Aatrox y Ornn. Sólido en el milagro; no era TheShy ni Bwipo.' },
      Svenskeren: { note: 'Jungla veterano. Tempo suficiente para que Jensen llevara las fights.' },
      Jensen: {
        note: 'Aatrox y LeBlanc de Play-In a semis. El mid que hizo creíble el milagro NA.',
        award: 'Motor del run',
      },
      Sneaky: { note: 'Último gran Worlds. Kai\'Sa y Xayah con el corazón de C9 en la camiseta.' },
      Zeyzal: { note: 'Rakan revelación. Un rookie de support en semifinales de Worlds.' },
    },
  },
  'kt-2018': {
    host: 'Worlds 2018 · Corea',
    seed: '1º LCK · KT Rolster',
    record: 'Cuartos · 2-3 vs IG',
    path: 'Grupos 1º · QF Invictus Gaming 2-3',
    story:
      'El favorito coreano. Smeb, Score, Deft y Mata tenían serie 2-1 y match point… y TheShy/Rookie la remontaron. El 2-3 más doloroso de la LCK en Incheon.',
    honors: ['Cuartos de final', '1º LCK', 'Remontados por IG'],
    players: {
      Smeb: { note: 'Aatrox y Camille. Todavía un top de élite; TheShy le ganó el hype y la serie.' },
      Score: {
        note: 'El capitán. Xin Zhao y Taliyah de sistema. El jungla más fiable de Corea aquel verano.',
        award: 'Capitán',
      },
      Ucal: { note: 'Mid joven. Bien en grupos; Rookie lo superó cuando IG apretó.' },
      Deft: { note: 'Kai\'Sa de élite. Estuvo a un mapa de semis; el anillo llegaría en 2022.' },
      Mata: { note: 'Campeón de 2014 de vuelta. Rakan y shotcall; no alcanzó para cerrar el 3-1.' },
    },
  },
  'rng-2018': {
    host: 'Worlds 2018 · Corea',
    seed: '2º LPL · Royal Never Give Up',
    record: 'Cuartos · 2-3 vs G2',
    path: 'Grupos 1º · QF G2 Esports 2-3',
    story:
      'El último Worlds de Uzi. RNG era candidata al título y G2 la eliminó 3-2 en cuartos. Xiaohu y Karsa pelearon, pero el 2v2 de bot no bastó. Uzi no volvió a un Worlds.',
    honors: ['Cuartos de final', 'Último Worlds de Uzi', 'Eliminados por G2'],
    players: {
      Letme: { note: 'Top de Ornn. Ancla; no era un carry en el meta de Aatrox.' },
      Karsa: { note: 'Xin Zhao agresivo. El jungla que más problemas le dio a Jankos.' },
      Xiaohu: { note: 'Mid de Aatrox y Lissandra. Muy alto nivel; Caps fue más flexible.' },
      Uzi: {
        note: 'Kai\'Sa y Xayah de despedida. Una de las grandes carreras de ADC se cierra en cuartos.',
        award: 'Despedida',
      },
      Ming: { note: 'Rakan de Uzi. El 2v2 seguía asustando; G2 lo apagó en el mapa 5.' },
    },
  },
  'fpx-2019': {
    host: 'Worlds 2019 · Europa (final en París)',
    seed: '1º LPL · FunPlus Phoenix',
    record: 'Campeón · Final 3-0 vs G2',
    path: 'Grupos 1º · QF Fnatic 3-1 · SF SKT 3-1 · Final G2 3-0',
    story:
      'Doinb inventó el mid-top flex, Tian cazó el mapa y GimGoon fue el ancla. FPX apagó a SKT en semis y barrió a G2 en París. El título más creativo de la LPL.',
    honors: ['Campeón del Mundo', 'Final 3-0 vs G2', '3-1 a SKT en semis'],
    players: {
      GimGoon: { note: 'Gnar y Gangplank de capitán. El top que no necesita ser TheShy para ganar Worlds.' },
      Tian: {
        note: 'Qiyana y Lee Sin de presión. El jungla que cazó a SKT y a G2.',
        award: 'Jungla del torneo',
      },
      Doinb: {
        note: 'Yone, Neeko, Ryze, Akali. El mid que juega en tres calles. El cerebro del anillo.',
        award: 'MVP de Worlds',
      },
      Lwx: { note: 'Xayah y Kai\'Sa. ADC silencioso que cerró París sin pedir el hype.' },
      Crisp: { note: 'Rakan y Leona. El support que hace engages de final y no los falla.' },
    },
  },
  'g2-2019': {
    host: 'Worlds 2019 · Europa',
    seed: '1º LEC · G2 Esports',
    record: 'Subcampeón · Final 0-3',
    path: 'Grupos 1º · QF DAMWON 3-1 · SF Griffin 3-1 · Final FPX 0-3',
    story:
      'El G2 de Caps, Jankos y Perkz. Eliminaron a DAMWON y a Griffin y llegaron a la final de París como el terror de Occidente. FPX no les dio un mapa. Sigue siendo el techo de la LEC.',
    honors: ['Subcampeón', 'Mejor LEC de la historia', 'SF 3-1 vs Griffin'],
    players: {
      Wunder: { note: 'Gnar y Kennen. Top de sistema; GimGoon le ganó la final en utilidad.' },
      Jankos: {
        note: 'Gragas y Lee Sin de élite. El jungla de Europa. Tian fue más decisivo en París.',
        award: 'Jungla de Occidente',
      },
      Caps: {
        note: 'Ryze, Akali, Sylas. El mejor mid de Occidente. Doinb le robó el flex y la copa.',
        award: 'Mid de Europa',
      },
      Perkz: { note: 'De mid a ADC. Xayah de finalista. El experimento funcionó hasta la final.' },
      Mikyx: { note: 'Rakan y Nautilus locos. El support que hace la identidad G2: caos con propósito.' },
    },
  },
  'skt-2019': {
    host: 'Worlds 2019 · Europa',
    seed: '2º LCK · SK Telecom T1',
    record: 'Semifinal · 1-3 vs FPX',
    path: 'Grupos 1º · QF Splyce 3-1 · SF FunPlus Phoenix 1-3',
    story:
      'Faker, Khan, Clid y Teddy. SKT volvió a semis y se encontró a un FPX que ya no respetaba dinastías. El 1-3 cierra el ciclo clásico de SKT antes de la era T1.',
    honors: ['Semifinalista', 'QF 3-1 vs Splyce', 'Última SKT en Worlds'],
    players: {
      Khan: { note: 'Gnar y Akali. Top agresivo de LCK; GimGoon le ganó la serie en utilidad.' },
      Clid: { note: 'Lee Sin y Elise. Jungla de highlights; Tian leyó mejor el Bo5.' },
      Faker: { note: 'Ryze y Akali de semis. No fue un mal torneo; FPX tenía más identidades.' },
      Teddy: { note: 'Xayah y Ezreal de consistencia. El ADC que nunca falla y rara vez gana el hype.' },
      Effort: { note: 'Nautilus y Rakan. Support joven en semis de Worlds; se notó la inexperiencia.' },
    },
  },
  'dwg-2020': {
    host: 'Worlds 2020 · Shanghái (burbuja COVID)',
    seed: '1º LCK · DAMWON Gaming',
    record: 'Campeón · Final 3-1 vs Suning',
    path: 'Grupos 1º · QF DRX 3-0 · SF G2 3-0 · Final Suning 3-1',
    story:
      'Canyon y ShowMaker se volvieron el eje del mundo. Nuguri partía toplanes, Ghost y BeryL no fallaron un smite decisivo. DAMWON no perdió ni un Bo5 hasta la final.',
    honors: ['Campeón del Mundo', 'SF 3-0 vs G2', 'Final 3-1', 'Nueva dinastía LCK'],
    players: {
      Nuguri: {
        note: 'Jayce y Renekton de carry. El top que abría el mapa para que Canyon cazara.',
        award: 'Top del torneo',
      },
      Canyon: {
        note: 'Kindred, Graves, Lillia. El jungla más completo del mundo. Worlds fue su coming-out.',
        award: 'Jungla del torneo',
      },
      ShowMaker: {
        note: 'Twisted Fate y Syndra. El mid que gana sin gritar. Socio perfecto de Canyon.',
        award: 'MVP de Worlds',
      },
      Ghost: { note: 'Ezreal y Kalista. El ADC que no necesita el hype para cerrar un Worlds.' },
      BeryL: { note: 'Tahm Kench y Pantheon. El support raro que gana finales con picks de laboratorio.' },
    },
  },
  'sn-2020': {
    host: 'Worlds 2020 · Shanghái',
    seed: '2º LPL · Suning',
    record: 'Subcampeón · Final 1-3',
    path: 'Grupos 1º · QF JDG 3-1 · SF TES 3-1 · Final DAMWON 1-3',
    story:
      'El milagro de Bin y SofM. Suning eliminó a TES (el terror de grupos) y llegó a la final. DAMWON fue un techo distinto, pero China tuvo anillo a un paso.',
    honors: ['Subcampeón', '3-1 a TES en semis', 'Bin breakout'],
    players: {
      Bin: {
        note: 'Jayce de 17 años en una final. El top que no tuvo miedo de Nuguri.',
        award: 'Revelación',
      },
      SofM: { note: 'Kindred y Graves. El jungla vietnamita que cazó a TES en semis.' },
      Angel: { note: 'Mid de TF y Orianna. Correcto; ShowMaker jugó otro deporte en la final.' },
      huanfeng: { note: 'Kalista y Ezreal. ADC de final; Ghost fue más limpio en los mapas largos.' },
      SwordArt: { note: 'Veterano de Worlds. Tahm Kench y shotcall para un roster joven.' },
    },
  },
  'tes-2020': {
    host: 'Worlds 2020 · Shanghái',
    seed: '1º LPL · Top Esports',
    record: 'Semifinal · 1-3 vs Suning',
    path: 'Grupos 1º (casi perfectos) · QF FNC 3-1 · SF Suning 1-3',
    story:
      'El equipo que iba a ganar Worlds. knight y JackeyLove destrozaron grupos y cuartos; Suning los leyó en semis. El mayor choke de favoritos de 2020.',
    honors: ['Semifinalista', 'Favoritos nº 1', 'Eliminados por Suning'],
    players: {
      '369': { note: 'Ornn y Jayce. Top de élite; Bin le ganó la serie en agresividad.' },
      Karsa: { note: 'Kindred de pressure. No encontró a SofM en los smites de semis.' },
      knight: {
        note: 'TF y Azir de grupos perfectos. El mid más temido del torneo… hasta el Bo5 de SF.',
        award: 'Mid de grupos',
      },
      JackeyLove: { note: 'Ezreal y Kalista. Campeón en 2018, favorito en 2020, fuera en semis.' },
      yuyanjia: { note: 'Support joven. La inexperiencia se notó cuando Suning apretó la serie.' },
    },
  },
  'edg-2021': {
    host: 'Worlds 2021 · Islandia (Reykjavík)',
    seed: '2º LPL · EDward Gaming',
    record: 'Campeón · Final 3-2 vs DK',
    path: 'Grupos 1º · QF 100 Thieves 3-0 · SF Gen.G 3-2 · Final DK 3-2',
    story:
      'Scout, Viper y Meiko ganaron el Worlds más sufrido: 3-2 a Gen.G y 3-2 a los vigentes DAMWON KIA. Flandre y JieJie soltaron a un Viper que no falló un teamfight largo.',
    honors: ['Campeón del Mundo', 'Final 3-2 vs DK', 'SF 3-2 vs GEN'],
    players: {
      Flandre: { note: 'Graves y Camille. Top agresivo que no se escondió de Khan en la final.' },
      JieJie: { note: 'Xin Zhao y Lee Sin. Jungla de tempo para que Scout y Viper cerraran.' },
      Scout: {
        note: 'LeBlanc y Sylas. El mid más frío de Islandia. Apagó a ShowMaker en el mapa 5.',
        award: 'MVP de la final',
      },
      Viper: {
        note: 'Aphelios y Lucian. ADC de ejecución. El carry silencioso del anillo.',
        award: 'ADC del torneo',
      },
      Meiko: { note: 'Rakan y Lulu. El support más fiable de la LPL, por fin campeón.' },
    },
  },
  'dk-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '1º LCK · DWG KIA',
    record: 'Subcampeón · Final 2-3',
    path: 'Grupos 1º · QF MAD 3-0 · SF T1 3-2 · Final EDG 2-3',
    story:
      'Los vigentes, con Khan por Nuguri. Canyon y ShowMaker siguieron siendo el mejor eje del mundo y se dejaron el anillo en un mapa 5. T1 les hizo sudar las semis.',
    honors: ['Subcampeón', 'SF 3-2 vs T1', 'Final 2-3'],
    players: {
      Khan: { note: 'Graves y Camille. Top veterano; Flandre le ganó el mapa 5 en agresividad.' },
      Canyon: { note: 'Lee Sin y Xin Zhao. Todavía el mejor jungla del mundo. No bastó.' },
      ShowMaker: {
        note: 'Sylas y Azir. El mid campeón defiende corona y se queda a un mapa.',
        award: 'Mid del torneo',
      },
      Ghost: { note: 'Aphelios de sistema. Viper fue el ADC más decisivo de aquella final.' },
      BeryL: { note: 'Rakan campeón defensor. Meiko le empató el 2v2 y le ganó el mapa 5.' },
    },
  },
  't1-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '2º LCK · T1',
    record: 'Semifinal · 2-3 vs DK',
    path: 'Grupos 1º · QF HLE 3-0 · SF DK 2-3',
    story:
      'El primer Worlds del roster Zeus? No: Canna, Oner, Faker, Gumayusi, Keria. Gumayusi y Keria se presentan al mundo. DK los elimina 3-2 en una semifinal de infarto.',
    honors: ['Semifinalista', 'Debut de Keria/Gumayusi', 'SF 2-3 vs DK'],
    players: {
      Canna: { note: 'Graves y Gwen. Top correcto; todavía no era el Zeus de las finales.' },
      Oner: { note: 'Lee Sin de futuro. El jungla que aprendería a ganar Worlds dos años después.' },
      Faker: { note: 'LeBlanc y Sylas de semis. El capitán que reconstruye T1 en Islandia.' },
      Gumayusi: {
        note: 'Aphelios de 19 años en semis. El ADC que pide a gritos un anillo.',
        award: 'Revelación ADC',
      },
      Keria: {
        note: 'Rakan y Lulu de otro planeta. El mejor support rookie que se recuerde en Worlds.',
        award: 'Support revelación',
      },
    },
  },
  'gen-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '1º de grupos / LCK · Gen.G',
    record: 'Semifinal · 2-3 vs EDG',
    path: 'Grupos 1º · QF C9 3-0 · SF EDG 2-3',
    story:
      'Ruler fue el mejor ADC de grupos y cuartos. Gen.G tuvo match point contra EDG y se quedó a un mapa de la final. Bdd y Clid no encontraron el cierre.',
    honors: ['Semifinalista', 'SF 2-3 vs EDG', 'Ruler all-pro'],
    players: {
      Rascal: { note: 'Gwen y Graves. Top funcional; Flandre fue más agresivo en los mapas largos.' },
      Clid: { note: 'Lee Sin de pressure. Bien en cuartos; JieJie le ganó el tempo de semis.' },
      Bdd: { note: 'Azir y TF. Mid de élite; Scout cerró mejor el mapa 5.' },
      Ruler: {
        note: 'Aphelios y Draven. El ADC más temido del torneo. Se quedó sin final por un mapa.',
        award: 'ADC de grupos',
      },
      Life: { note: 'Leona y Rakan. Support correcto; Meiko fue el de la serie.' },
    },
  },
  'drx-2022': {
    host: 'Worlds 2022 · EE.UU. (final en San Francisco)',
    seed: '4º LCK · DRX',
    record: 'Campeón · Final 3-2 vs T1',
    path: 'Play-In · Grupos · QF EDG 3-2 · SF GEN 3-1 · Final T1 3-2',
    story:
      'El milagro más grande de Worlds. 4º de LCK, Play-In, y un Deft que esperó 10 años. Kingen ganó la final con Aatrox, Zeka destrozó mids y BeryL sacó Heimerdinger. San Francisco lloró.',
    honors: ['Campeón del Mundo', 'Desde el 4º seed', 'Final 3-2 vs T1', 'Deft campeón'],
    players: {
      Kingen: {
        note: 'Aatrox de la final. El top que se comió a Zeus en el mapa 5. Finals MVP.',
        award: 'MVP de la final',
      },
      Pyosik: { note: 'Viego y Maokai. Jungla de sistema que no falló un smite cuando el mundo miraba.' },
      Zeka: {
        note: 'Azir y Ahri. El mid que llegó de la LPL y se hizo gigante en el Chase Center.',
        award: 'Mid del milagro',
      },
      Deft: {
        note: 'Diez años después, el anillo. Varus y Caitlyn de capitán. El ADC más querido del mundo.',
        award: 'Capitán campeón',
      },
      BeryL: {
        note: 'Heimerdinger, Yuumi, Renata. El support que gana Worlds con picks que nadie entiende.',
        award: 'Laboratorio',
      },
    },
  },
  't1-2022': {
    host: 'Worlds 2022 · EE.UU.',
    seed: '2º LCK · T1',
    record: 'Subcampeón · Final 2-3',
    path: 'Grupos 1º · QF RNG 3-0 · SF JDG 3-1 · Final DRX 2-3',
    story:
      'El primer final del big five: Zeus, Oner, Faker, Gumayusi, Keria. Parecían destinados al anillo y Deft se lo robó en el mapa 5. El dolor que forjó 2023 y 2024.',
    honors: ['Subcampeón', 'Final 2-3', 'Nacimiento del dynasty roster'],
    players: {
      Zeus: { note: 'Aatrox y Fiora. Top de futuro; Kingen le ganó el mapa que importaba.' },
      Oner: { note: 'Viego y Sejuani. Jungla de élite; Pyosik fue más frío en el 5.' },
      Faker: {
        note: 'Quinta final. Azir y Akali. El capitán que se queda a un mapa… otra vez.',
        award: 'Capitán',
      },
      Gumayusi: { note: 'Varus y Caitlyn. ADC de final; Deft tenía diez años de hambre más.' },
      Keria: { note: 'Renata y Yuumi. El mejor support del mundo, sin anillo. Todavía.' },
    },
  },
  'jdg-2022': {
    host: 'Worlds 2022 · EE.UU.',
    seed: '1º LPL · JD Gaming',
    record: 'Semifinal · 1-3 vs T1',
    path: 'Grupos 1º · QF Rogue 3-0 · SF T1 1-3',
    story:
      'Kanavi y 369 llegaron como el bloque más físico de China. T1 los leyó en semis y Faker/Keria apagaron el side de Yagao. Un paso atrás antes del JDG 2023.',
    honors: ['Semifinalista', '1º LPL', 'SF 1-3 vs T1'],
    players: {
      '369': { note: 'Aatrox y Gragas. Top de LPL; Zeus fue más flexible en el Bo5.' },
      Kanavi: { note: 'Viego y Lee Sin. Jungla mecánico; Oner ganó el mapa, no el clip.' },
      Yagao: { note: 'Azir de sistema. Capitán silencioso; Faker le ganó la serie en identidad.' },
      Hope: { note: 'Varus y Caitlyn. ADC correcto; Gumayusi tiró más del carro.' },
      Missing: { note: 'Yuumi y Renata. Support de élite LPL; Keria jugó otro nivel.' },
    },
  },
  'gen-2022': {
    host: 'Worlds 2022 · EE.UU.',
    seed: '1º LCK · Gen.G',
    record: 'Semifinal · 1-3 vs DRX',
    path: 'Grupos 1º · QF RNG 3-2 · SF DRX 1-3',
    story:
      'Chovy y Ruler, el eje más limpio de Corea. Gen.G era el favorito LCK y DRX, el 4º seed, los eliminó 3-1. El plot twist que hizo posible el milagro de Deft.',
    honors: ['Semifinalista', '1º LCK', 'Eliminados por DRX'],
    players: {
      Doran: { note: 'Aatrox de sistema. Top fiable; Kingen fue el de la historia.' },
      Peanut: { note: 'Viego veterano. No encontró a Pyosik cuando DRX creyó en el milagro.' },
      Chovy: {
        note: 'Azir perfecto. El mejor laner del mundo, otra vez sin final de Worlds.',
        award: 'Lane king',
      },
      Ruler: { note: 'Varus de élite. ADC campeón en 2017, favorito en 2022, fuera en semis.' },
      Lehends: { note: 'Yuumi y Renata. Support de Gen.G; BeryL sacó Heimerdinger y se llevó la serie.' },
    },
  },
  't1-2023': {
    host: 'Worlds 2023 · Corea (final en Seúl)',
    seed: '2º LCK · T1',
    record: 'Campeón · Final 3-0 vs Weibo',
    path: 'Swiss 3-0 · QF LNG 3-0 · SF JDG 3-1 · Final WBG 3-0',
    story:
      'El anillo que faltaba. En casa, contra el JDG de 19-0 y contra TheShy en la final. Zeus, Oner, Faker, Gumayusi y Keria barrieron Seúl. Faker, cuarto título. El Gocheok se vino abajo.',
    honors: ['Campeón del Mundo', '4º anillo de Faker', 'Final 3-0', 'SF 3-1 vs JDG'],
    players: {
      Zeus: {
        note: 'K\'Sante y Jax. El top que no falló un side en Seúl. Redención de 2022.',
        award: 'Top campeón',
      },
      Oner: { note: 'Vi y Sejuani. Jungla de tempo mundial. El socio que Faker merecía.' },
      Faker: {
        note: 'Ahri, Azir, Orianna. Cuarto Worlds, en casa. El mapa más grande del deporte.',
        award: 'MVP de Worlds',
      },
      Gumayusi: { note: 'Kalista y Kai\'Sa. ADC de anillo. Cerró fights que Keria le ponía en bandeja.' },
      Keria: {
        note: 'Rakan, Neeko, Milio. El mejor support del mundo, por fin campeón.',
        award: 'Support del torneo',
      },
    },
  },
  'wbg-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '4º LPL · Weibo Gaming',
    record: 'Subcampeón · Final 0-3',
    path: 'Swiss · QF NRG 3-0 · SF BLG 3-2 · Final T1 0-3',
    story:
      'TheShy a otra final. Weibo eliminó a NRG y remontó a BLG en semis. En el Gocheok, T1 no les dio un mapa. Xiaohu y Crisp pelearon; Faker estaba en casa.',
    honors: ['Subcampeón', 'SF 3-2 vs BLG', 'TheShy segunda final'],
    players: {
      TheShy: {
        note: 'K\'Sante y Jax. Segunda final. Zeus le devolvió todas las lanes que 2018 le había quitado a otros.',
        award: 'Top finalista',
      },
      Weiwei: { note: 'Vi y Sejuani. Jungla de fe; Oner controló cada objetivo de la final.' },
      Xiaohu: { note: 'Ahri y Azir. Veterano de mil Worlds. El capitán que sí llegó a la final.' },
      Light: { note: 'Kalista y Kai\'Sa. ADC de final; Gumayusi tiró más del 5v5.' },
      Crisp: { note: 'Campeón en 2019, finalista en 2023. Rakan de élite; Keria estaba poseído.' },
    },
  },
  'jdg-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '1º LPL · JD Gaming',
    record: 'Semifinal · 1-3 vs T1',
    path: 'Swiss 3-0 · QF KT 3-1 · SF T1 1-3',
    story:
      'El 19-0, Knight, Ruler, Kanavi, 369. El mejor equipo del mundo… hasta que T1 los esperó en semis. El 1-3 más sonado de la década. Favoritos absolutos, sin final.',
    honors: ['Semifinalista', 'Favoritos nº 1', 'Swiss 3-0', 'SF 1-3 vs T1'],
    players: {
      '369': { note: 'K\'Sante y Rumble. Top de sistema; Zeus fue el carry de la serie.' },
      Kanavi: { note: 'Vi y Lee Sin. Jungla de highlights; Oner ganó cada Herald decisivo.' },
      Knight: {
        note: 'Ahri y Azir de MVP de temporada. Faker le ganó el Worlds en su propia calle.',
        award: 'Mid de la LPL',
      },
      Ruler: {
        note: 'Zeri y Xayah. Campeón en 2017, el ADC más limpio de 2023. Se quedó en semis otra vez.',
        award: 'ADC del año',
      },
      Missing: { note: 'Rakan y Milio. Support de élite; Keria jugó la serie de su vida.' },
    },
  },
  'blg-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '2º LPL · Bilibili Gaming',
    record: 'Semifinal · 2-3 vs Weibo',
    path: 'Swiss · QF GEN 3-1 · SF Weibo 2-3',
    story:
      'Bin, Elk y ON. BLG eliminó a Gen.G y se dejó la final en un 2-3 contra Weibo. El núcleo que un año después sí llegaría a la final de Londres.',
    honors: ['Semifinalista', 'QF 3-1 vs GEN', 'SF 2-3 vs WBG'],
    players: {
      Bin: { note: 'K\'Sante y Jax. Top agresivo. TheShy le ganó la semifinal en identidad.' },
      Xun: { note: 'Vi y Xin Zhao. Jungla de tempo; Weiwei le robó los mapas largos.' },
      Yagao: { note: 'Ahri de capitán. El mid veterano que no pudo con Xiaohu en el 5.' },
      Elk: { note: 'Kai\'Sa y Zeri. ADC revelación de la LPL. La final tendría que esperar.' },
      ON: { note: 'Rakan loco. Support de engage; Crisp fue más frío en el mapa 5.' },
    },
  },
  'nrg-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '3º LCS · NRG (Cinderella)',
    record: 'Semifinal · 0-3 vs Weibo',
    path: 'Swiss · QF G2 3-1 · SF Weibo 0-3',
    story:
      'El milagro NA. NRG eliminó a G2 3-1 en cuartos con Palafox y FBI y se plantó en semis. Weibo los barrió, pero fue el primer semis de Norteamérica desde Cloud9 2018.',
    honors: ['Semifinalista', '3-1 a G2', 'Cinderella NA'],
    players: {
      Dhokla: { note: 'K\'Sante de underdog. Top que no se escondió de TheShy… un mapa, al menos.' },
      Contractz: { note: 'Vi de fe. Jungla del milagro; cazó a G2 y se quedó sin smites vs Weibo.' },
      Palafox: {
        note: 'Ahri de cuartos. El mid que creyó que G2 se podía ganar. Tenía razón.',
        award: 'Motor del run',
      },
      FBI: { note: 'Kai\'Sa australiano. ADC de semis; Light era un techo distinto.' },
      IgNar: { note: 'Veterano. Rakan y Nautilus para un roster que no debía estar ahí.' },
    },
  },
  't1-2024': {
    host: 'Worlds 2024 · Europa (final en el O2 de Londres)',
    seed: '2º LCK · T1',
    record: 'Campeón · Final 3-1 vs BLG',
    path: 'Swiss 3-1 · QF LNG 3-0 · SF Gen.G 3-1 · Final BLG 3-1',
    story:
      'Back to back. T1 elimina a Gen.G en semis (el eterno rival) y a BLG en el O2. Faker, quinto anillo. Keria y Oner en modo absoluto. El O2 cantó “Faker what was that”.',
    honors: ['Campeón del Mundo', '5º anillo de Faker', 'B2B', 'Final 3-1 vs BLG'],
    players: {
      Zeus: { note: 'Camille y Renekton. Segundo anillo. El top que ya no duda en una final.' },
      Oner: {
        note: 'Sejuani, Xin Zhao, Skarner. Jungla de dinastía. Dos Worlds seguidos.',
        award: 'Jungla campeón',
      },
      Faker: {
        note: 'Ahri, Aurora, Galio. Quinto título. El jugador más ganador de la historia de Worlds.',
        award: 'Leyenda · 5 anillos',
      },
      Gumayusi: { note: 'Ashe y Ezreal. Segundo anillo. El ADC que cierra Londres sin pestañear.' },
      Keria: {
        note: 'Rell, Poppy, Alistar. Support de dos copas. El mejor del mundo, sin discusión.',
        award: 'Support del torneo',
      },
    },
  },
  'blg-2024': {
    host: 'Worlds 2024 · Europa',
    seed: '1º LPL · Bilibili Gaming',
    record: 'Subcampeón · Final 1-3',
    path: 'Swiss 3-0 · QF TES 3-0 · SF HLE 3-1 · Final T1 1-3',
    story:
      'Bin, Knight, Elk y ON. El mejor equipo de China llega a la final de Londres y T1 le gana 3-1. Knight pelea el mid; Faker cierra el O2. La final que BLG persiguió un año.',
    honors: ['Subcampeón', 'Swiss 3-0', 'Final 1-3 vs T1'],
    players: {
      Bin: {
        note: 'Camille y Jayce. Top de final. Zeus le ganó los sides que importaban.',
        award: 'Top de la LPL',
      },
      Xun: { note: 'Sejuani y Xin Zhao. Jungla de tempo; Oner controló Herald y Barón.' },
      Knight: {
        note: 'Ahri y Aurora. El mid más caliente de China. Faker le ganó el Worlds, no el lane.',
        award: 'Mid de la LPL',
      },
      Elk: { note: 'Ashe y Kai\'Sa. ADC de final; Gumayusi cerró mejor los teamfights largos.' },
      ON: { note: 'Rell y Rakan. Support de engage mundial; Keria fue el de la serie.' },
    },
  },
  'hle-2024': {
    host: 'Worlds 2024 · Europa',
    seed: '3º LCK · Hanwha Life',
    record: 'Semifinal · 1-3 vs BLG',
    path: 'Swiss · QF WBG 3-1 · SF BLG 1-3',
    story:
      'Zeka, Viper, Peanut y Doran. HLE eliminó a Weibo y se plantó en semis. BLG fue un techo de LPL que no pudieron saltar. El núcleo que un año después volvería a una final.',
    honors: ['Semifinalista', 'QF 3-1 vs WBG', 'SF 1-3 vs BLG'],
    players: {
      Doran: { note: 'K\'Sante y Camille. Top de sistema; Bin fue más agresivo en el Bo5.' },
      Peanut: { note: 'Sejuani veterano. Jungla de mil series; Xun le ganó el tempo de semis.' },
      Zeka: {
        note: 'Ahri y Yone. Campeón en 2022, semifinalista en 2024. El mid que siempre llega lejos.',
        award: 'Mid de HLE',
      },
      Viper: { note: 'Ashe y Ezreal. Campeón en 2021. ADC de élite; Elk le ganó la semifinal.' },
      Delight: { note: 'Rell y Rakan. Support joven de semis; ON fue más sucio y más decisivo.' },
    },
  },
  'gen-2024': {
    host: 'Worlds 2024 · Europa',
    seed: '1º LCK · Gen.G',
    record: 'Semifinal · 1-3 vs T1',
    path: 'Swiss 3-0 · QF FLY 3-1 · SF T1 1-3',
    story:
      'Kiin, Canyon, Chovy, Peyz, Lehends. El mejor roster de temporada regular se vuelve a cruzar con T1 en knockout. Otra semifinal, otro 1-3. Chovy sigue esperando su final de Worlds.',
    honors: ['Semifinalista', '1º LCK', 'Swiss 3-0', 'SF 1-3 vs T1'],
    players: {
      Kiin: { note: 'K\'Sante y Ornn. El top más limpio de LCK; Zeus juega las finales.' },
      Canyon: {
        note: 'Sejuani y Xin Zhao. Campeón en 2020. El jungla eterno; Oner le ganó 2024.',
        award: 'Jungla de LCK',
      },
      Chovy: {
        note: 'Azir y Ahri perfectos. El mejor laner del planeta, otra vez sin final.',
        award: 'Lane king',
      },
      Peyz: { note: 'Ashe y Kai\'Sa. ADC joven de élite; Gumayusi tiene los anillos.' },
      Lehends: { note: 'Rell y Bard. Support de Gen.G; Keria es el de las copas.' },
    },
  },
  't1-2025': {
    host: 'Worlds 2025 · China',
    seed: '2º LCK · T1',
    record: 'Campeón · threepeat',
    path: 'Swiss · QF · SF · Final 3-2',
    story:
      'Doran hereda el top de Zeus y T1 no se cae. Faker levanta el sexto. Oner, Gumayusi y Keria firman el threepeat. El roster más ganador de la era moderna, con un top nuevo y el mismo capitán.',
    honors: ['Campeón del Mundo', '6º anillo de Faker', 'Threepeat', 'Doran campeón'],
    players: {
      Doran: {
        note: 'Gwen y Rumble. El top que llegó de Gen.G y HLE y levantó el anillo a la primera con T1.',
        award: 'Top campeón',
      },
      Oner: { note: 'Vi y Xin Zhao. Tercer Worlds seguido. El jungla de la dinastía.' },
      Faker: {
        note: 'Azir, Ryze, Ahri. Sexto título. Ya no hay debate: es el más grande.',
        award: 'Leyenda · 6 anillos',
      },
      Gumayusi: { note: 'Kai\'Sa y Xayah. Tercer anillo. El ADC de la era T1.' },
      Keria: {
        note: 'Rakan y Alistar. Tres copas. El support más decisivo de la década.',
        award: 'Support de la dinastía',
      },
    },
  },
  'hle-2025': {
    host: 'Worlds 2025 · China',
    seed: '1º LCK · Hanwha Life',
    record: 'Subcampeón · Final vs T1',
    path: 'Swiss 3-0 · QF · SF · Final vs T1',
    story:
      'Zeus se pone la camiseta de HLE y persigue el anillo que T1 sigue defendiendo. Zeka y Viper arrastran a Hanwha a la final; Faker no suelta la copa. El duelo Zeus vs su ex equipo.',
    honors: ['Subcampeón', '1º LCK', 'Zeus finalista vs T1'],
    players: {
      Zeus: {
        note: 'Gwen y Jayce. Final contra su casa. El top más mecánico del mundo, otra vez a un paso.',
        award: 'Top finalista',
      },
      Peanut: { note: 'Vi veterano. Jungla de mil Worlds; Oner tiene más copas.' },
      Zeka: { note: 'Azir campeón en 2022, finalista en 2025. El mid que siempre vuelve.' },
      Viper: { note: 'Kai\'Sa de final. Campeón en 2021; Gumayusi le ganó el 2025.' },
      Delight: { note: 'Rakan de final. Support joven contra Keria: la serie más dura del rol.' },
    },
  },
  'gen-2025': {
    host: 'Worlds 2025 · China',
    seed: '2º LCK · Gen.G',
    record: 'Semifinal',
    path: 'Swiss · QF · SF',
    story:
      'Kiin, Canyon, Chovy y Ruler reunidos. Sobre el papel, el roster más limpio del mundo. En Worlds, otra semifinal. Chovy sigue siendo el mejor laner; T1 y HLE siguen jugando las finales.',
    honors: ['Semifinalista', 'Chovy + Ruler', 'Mejor temporada regular'],
    players: {
      Kiin: { note: 'K\'Sante de élite. El top más estable de LCK; las copas se las llevan otros.' },
      Canyon: { note: 'Vi y Pantheon. Campeón en 2020. El jungla eterno de las semis.' },
      Chovy: {
        note: 'Azir y Viktor. Sigue siendo el terror del lane. El anillo se le resiste.',
        award: 'Lane king',
      },
      Ruler: { note: 'Kai\'Sa campeón en 2017 y 2023 (JDG). De vuelta a Gen.G, otra semifinal.' },
      Duro: { note: 'Support joven de un superteam. El rol más difícil para debutar en Worlds.' },
    },
  },
  'al-2025': {
    host: 'Worlds 2025 · China',
    seed: '1º LPL · Anyone\'s Legend',
    record: 'Semifinal',
    path: 'Swiss · QF · SF',
    story:
      'Flandre y Tarzan arrastran a AL al knockout de un Worlds en casa. China vuelve a semis con un roster que no es BLG ni JDG. El techo lo ponen T1 y HLE.',
    honors: ['Semifinalista', '1º LPL', 'Flandre en casa'],
    players: {
      Flandre: {
        note: 'Gwen y Ambessa. Campeón en 2021. El top que juega Worlds en casa otra vez.',
        award: 'Capitán',
      },
      Tarzan: { note: 'Vi y Xin Zhao. Jungla de LPL de élite. Semis merecidas.' },
      Shanks: { note: 'Azir y Ahri. Mid revelación de China; los Bo5 largos pesan.' },
      Hope: { note: 'Kai\'Sa de semis. ADC de JDG 2022 de vuelta al knockout.' },
      Kael: { note: 'Rakan de un 1er seed. Support que no se esconde en Worlds.' },
    },
  },
  'g2-2020': {
    host: 'Worlds 2020 · Shanghái',
    seed: '1º LEC · G2 Esports',
    record: 'Cuartos · 0-3 vs TES',
    path: 'Grupos 1º · QF Top Esports 0-3',
    story:
      'El G2 de Caps y Perkz llegaba como terror de Occidente y TES lo barrió 0-3. El final abrupto de la era más brillante de la LEC. Jankos no encontró el mapa.',
    honors: ['Cuartos de final', '1º LEC', '0-3 vs TES'],
    players: {
      Wunder: { note: 'Ornn y Jayce. Top de sistema; 369 le ganó la calle sin discutir.' },
      Jankos: { note: 'Kindred de élite. El jungla de Europa; Karsa le robó cada invade.' },
      Caps: {
        note: 'TF y Syndra. El mejor mid de Occidente, apagado 0-3 por knight.',
        award: 'Mid de Europa',
      },
      Perkz: { note: 'ADC de G2. Ezreal correcto; JackeyLove fue un huracán en cuartos.' },
      Mikyx: { note: 'Pantheon loco. El caos G2 no funcionó contra el lab de TES.' },
    },
  },
  'mad-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '1º LEC · MAD Lions',
    record: 'Cuartos · 0-3 vs DK',
    path: 'Grupos 1º · QF DWG KIA 0-3',
    story:
      'Elyoya y Humanoid lideraron el mejor MAD de Worlds. Ganaron su grupo y se toparon con los vigentes DAMWON. El 0-3 duele, pero Europa tuvo un 1er seed creíble.',
    honors: ['Cuartos de final', '1º de grupos LEC', '0-3 vs DK'],
    players: {
      Armut: { note: 'Graves y Camille. Top agresivo; Khan era un techo de finalista.' },
      Elyoya: {
        note: 'Lee Sin y Qiyana. El jungla de Europa. Canyon le dio una lección de Worlds.',
        award: 'Jungla LEC',
      },
      Humanoid: { note: 'LeBlanc y Sylas. Mid de grupos; ShowMaker cerró la serie en tres mapas.' },
      Carzzy: { note: 'Draven y Lucian. ADC de caos; Ghost no le dio el 2v2.' },
      Kaiser: { note: 'Rakan de 1er seed. Support correcto; BeryL jugaba otra competición.' },
    },
  },
  'azf-2012': {
    host: 'Worlds 2012 · Los Ángeles',
    seed: '1º de Corea · Azubu Frost',
    record: 'Subcampeón · Final 1-3',
    path: 'Grupos 1º · SF CLG EU 2-0 · Final Taipei Assassins 1-3',
    story:
      'El favorito de Corea. MadLife ya era un mito de Blitzcrank y RapidStar controlaba el mapa, pero un wildcard de Taiwán les robó el primer Worlds. El 1-3 todavía duele en Seúl.',
    honors: ['Subcampeón', 'Favorito de S2', 'MadLife all-pro'],
    players: {
      Shy: { note: 'Top de Irelia y Jayce. Sólido; Stanley no le regaló la calle en la final.' },
      CloudTemplar: { note: 'Jungla de sistema. Más limpio que Lilballz; menos decisivo cuando TPA aceleró.' },
      RapidStar: { note: 'Anivia y TF de laboratorio. El mid de Corea; Toyz le ganó el mapa entero.' },
      Woong: { note: 'ADC correcto. Ezreal de grupos; BeBe cerró mejor las fights largas.' },
      MadLife: {
        note: 'Blitzcrank que asustaba al abrir el stream. El primer support global; no bastó en la final.',
        award: 'Support del torneo',
      },
    },
  },
  'm5-2012': {
    host: 'Worlds 2012 · Los Ángeles',
    seed: '1º de Europa / CIS · Moscow Five',
    record: 'Semifinal · 0-2 vs TPA',
    path: 'Grupos 1º · SF Taipei Assassins 0-2',
    story:
      'El primer terror de Occidente. Diamondprox inventaba el jungleo moderno y Alex Ich casteaba Anivia como si fuera un MMO. TPA los apagó en semis; el mito quedó.',
    honors: ['Semifinalista', 'Primer gran roster CIS/EU', 'Diamondprox highlight reel'],
    players: {
      Darien: { note: 'Top agresivo de Irelia. El caos M5 empezaba en su calle.' },
      Diamondprox: {
        note: 'Lee Sin que cambió cómo se juega la jungla. Invades, smites y un tempo que Europa copió diez años.',
        award: 'Jungla pionero',
      },
      'Alex Ich': {
        note: 'Anivia y Kha\'Zix de exhibición. El mid más mecánico de S2 fuera de Corea.',
        award: 'Carry de Europa',
      },
      Genja: { note: 'ADC estable. Farm y teamfights; no era el show, era el cierre.' },
      'GoSu Pepper': { note: 'Edward, entonces GoSu Pepper. Alistar y Blitz para que Diamondprox cazara.' },
    },
  },
  'njs-2013': {
    host: 'Worlds 2013 · Los Ángeles',
    seed: '2º de Corea · Najin Black Sword',
    record: 'Semifinal · 2-3 vs SKT',
    path: 'Grupos 1º · QF Gambit 2-1 · SF SK Telecom T1 2-3',
    story:
      'El 5 mapas contra el primer SKT de Faker. Ggoong y PraY tuvieron a la dinastía contra las cuerdas. Un mapa más y Worlds cambia de mito.',
    honors: ['Semifinalista', 'Llevaron a SKT al 5', 'PraY all-pro'],
    players: {
      save: { note: 'Top de tanks. Aguantó sides para que PraY hipercarreara.' },
      Watch: { note: 'Elise y Lee Sin de pressure. Menos sacrificado que bengi; más visible en highlights.' },
      Ggoong: {
        note: 'El mid que casi para a Faker. Gragas y Orianna de semifinal a cinco mapas.',
        award: 'Duelo del torneo',
      },
      Pray: { note: 'Caitlyn y Lucian de élite. Ya era un ADC de Worlds antes de KOO y ROX.' },
      Cain: { note: 'Thresh de Najin. Visión sucia; SKT le ganó el río en el mapa 5.' },
    },
  },
  'fnc-2013': {
    host: 'Worlds 2013 · Los Ángeles',
    seed: '1º de Europa · Fnatic',
    record: 'Semifinal · 1-3 vs Royal Club',
    path: 'Grupos 1º · QF 2-0 · SF Royal Club 1-3',
    story:
      'xPeke y YellOwStaR arrastran a Europa a semis. Rekkles debutaba en Worlds con 17 años. Uzi les ganó el bot y China llegó a su primera final.',
    honors: ['Semifinalista', '1º EU', 'Debut de Rekkles'],
    players: {
      sOAZ: { note: 'Shen y Renekton de book. El top que no se rompe; Royal lo ignoró para cazar bot.' },
      Cyanide: { note: 'Evelynn que asustaba en grupos. Menos impacto cuando Uzi cerró el 2v2.' },
      xPeke: {
        note: 'El backdoor, el Gragas, el shotcall. El mid que definió Fnatic durante cinco años.',
        award: 'Capitán',
      },
      Rekkles: { note: 'Lucian de 17 años. Ya era limpio; Uzi todavía era un huracán.' },
      YellOwStaR: { note: 'Thresh y Sona de élite. El cerebro de Fnatic; Tabe le ganó la final de bot.' },
    },
  },
  'omg-2014': {
    host: 'Worlds 2014 · Seúl',
    seed: '1º de China · Oh My God',
    record: 'Semifinal · 2-3 vs Star Horn',
    path: 'Grupos 1º · QF 3-0 · SF Star Horn Royal Club 2-3',
    story:
      'Gogoing y Cool eran el techo mecánico de la LPL. Llegaron a un 2-3 contra Uzi e inSec. Un mapa más y OMG, no Star Horn, juega la final contra Samsung White.',
    honors: ['Semifinalista', '1º LPL', 'Gogoing all-pro'],
    players: {
      Gogoing: {
        note: 'Rumble y Aatrox de carry. El top más temido de China; Looper no llegó a verlo.',
        award: 'Top de China',
      },
      Loveling: { note: 'Rengar de pressure. Menos laboratorio que DanDy; más caos en el río.' },
      Cool: { note: 'Yasuo y Zed. Mid de highlights; Corn le ganó el 5º mapa con más sangre fría.' },
      san: { note: 'ADC de Tristana. Sólido; Uzi era un techo distinto.' },
      Cloud: { note: 'Thresh de 1er seed. Correcto; Zero e inSec jugaban otra serie.' },
    },
  },
  'og-2015': {
    host: 'Worlds 2015 · Europa (final en Berlín)',
    seed: '2º EU · Origen',
    record: 'Semifinal · 0-3 vs SKT',
    path: 'Grupos 1º · QF PAIN 3-0 · SF SK Telecom T1 0-3',
    story:
      'xPeke armó un superteam exprés con sOAZ y Mithy y se plantó en semis en casa. SKT no dejó que el cuento europeo llegara a Berlín. El 0-3 fue una clase, no un robo.',
    honors: ['Semifinalista', '1º de grupos', 'El último gran xPeke'],
    players: {
      sOAZ: { note: 'Gnar y Maokai de veterano. Aguantó a Marin más de lo que el 0-3 sugiere.' },
      Amazing: { note: 'Rek\'Sai de cover. Jungla limpio; bengi le ganó cada vision line.' },
      xPeke: {
        note: 'Azir de semis. El capitán que llevó a Origen al knockout; Faker cerró el cuento.',
        award: 'Capitán',
      },
      Niels: { note: 'Kalista de grupos. ADC de un roster de veteranos; Bang era un techo de campeón.' },
      Mithy: { note: 'Alistar y Janna de shotcall. El support que hacía jugar a xPeke; Wolf no le dio el río.' },
    },
  },
  'anx-2016': {
    host: 'Worlds 2016 · EE.UU.',
    seed: 'Wildcard CIS · Albus NoX Luna',
    record: 'Cuartos · 0-3 vs ROX',
    path: 'Play-In · Grupos 2º (sobre G2) · QF ROX Tigers 0-3',
    story:
      'El milagro wildcard. Un roster CIS eliminó a G2 en grupos y se plantó en cuartos. ROX los barrió, pero el mito de ANX sigue en cada Worlds: cualquiera puede romper un grupo.',
    honors: ['Cuartos de final', 'Wildcard que tumbó a G2', 'Cuento CIS'],
    players: {
      Smurf: { note: 'Poppy de fe. Top de wildcard que no se escondió contra Smeb.' },
      PvPStejos: { note: 'Elise sucio. Jungla de Play-In que cazó a G2 en grupos.' },
      Kira: { note: 'Viktor de milagro. Mid que ganó su grupo; Kuro era otro deporte en cuartos.' },
      aMiracle: { note: 'Jhin de cuartos. ADC que creyó; Pray cerró la serie sin discutir.' },
      Likkrit: {
        note: 'Karma de shotcall. El cerebro del cuento; Gorilla le dio una lección de Worlds.',
        award: 'Alma del milagro',
      },
    },
  },
  'we-2017': {
    host: 'Worlds 2017 · China',
    seed: '2º LPL · Team WE',
    record: 'Semifinal · 1-3 vs Samsung',
    path: 'Grupos 1º · QF Cloud9 3-2 · SF Samsung Galaxy 1-3',
    story:
      'Mystic y 957 llevaron a WE a un 3-2 contra C9 y a semis en casa. Samsung, camino del anillo, no perdonó. El último gran Worlds de la WE clásica.',
    honors: ['Semifinalista', '3-2 vs C9', 'Mystic all-pro'],
    players: {
      '957': { note: 'Gnar y Maokai de ancla. Top que no se rompe; CuVee le ganó el side en semis.' },
      Condi: { note: 'Sejuani de pressure. Jungla de un 3-2; Ambition era un techo de campeón.' },
      xiye: { note: 'Azir de semis. Mid correcto; Crown cerró las fights largas.' },
      Mystic: {
        note: 'Xayah que casi elimina a C9. ADC de LPL de élite; Ruler era el destino.',
        award: 'ADC de China',
      },
      Ben: { note: 'Rakan de 3-2. Support sucio y útil; CoreJJ jugaba la final en la cabeza.' },
    },
  },
  'lz-2017': {
    host: 'Worlds 2017 · China',
    seed: '1º LCK · Longzhu Gaming',
    record: 'Cuartos · 2-3 vs RNG',
    path: 'Grupos 1º · QF Royal Never Give Up 2-3',
    story:
      'El 1er seed de Corea con Khan, PraY y Gorilla. Uzi les ganó un 2-3 de infarto. Longzhu era el techo de LCK y se fue en cuartos; Samsung levantó el anillo.',
    honors: ['Cuartos de final', '1º LCK', '2-3 vs Uzi'],
    players: {
      Khan: {
        note: 'Gnar y Rumble de 1er seed. El top más temido de Corea; Letme no era el problema, Uzi sí.',
        award: 'Top de LCK',
      },
      Cuzz: { note: 'Gragas de cover. Jungla joven de un superteam; Mlxg le ganó el 5º mapa.' },
      Bdd: { note: 'Azir de cuartos. Mid de futuro; Xiaohu cerró la serie con más sangre fría.' },
      Pray: { note: 'Xayah de élite. ADC de KOO/ROX en otro jersey; Uzi fue un huracán en el 2-3.' },
      Gorilla: { note: 'Rakan de 1er seed. Support de dinastía Tigers; Ming le ganó el shotcall del 5.' },
    },
  },
  'g2-2018': {
    host: 'Worlds 2018 · Corea',
    seed: '1º LEC · G2 Esports',
    record: 'Semifinal · 0-3 vs Fnatic',
    path: 'Grupos 2º · QF RNG 3-2 · SF Fnatic 0-3',
    story:
      'Perkz mid. G2 eliminó a Uzi en un 3-2 de cuartos que Europa todavía pone en bucle y luego Fnatic los barrió 0-3 en la guerra civil. El roster que demostró que G2 también duele en knockout.',
    honors: ['Semifinalista', '3-2 vs RNG / Uzi', 'Guerra civil vs Fnatic'],
    players: {
      Wunder: { note: 'Aatrox y Ornn. Top de sistema; Bwipo le ganó la calle en el 0-3.' },
      Jankos: { note: 'Xin Zhao de cuartos. El jungla que cazó a RNG; Broxah le copió el libro en semis.' },
      Perkz: {
        note: 'Aatrox y LeBlanc. Mid de un 3-2 a Uzi. El Perkz más temido de G2 antes de moverse a ADC.',
        award: 'Héroe del 3-2',
      },
      Hjarnan: { note: 'Kai\'Sa de semis. ADC funcional; Rekkles era un techo de finalista.' },
      Wadid: { note: 'Rakan sucio. Support de un 3-2; Hylissang le ganó el caos en la semifinal.' },
    },
  },
  'ig-2019': {
    host: 'Worlds 2019 · Europa',
    seed: '1º LPL · Invictus Gaming',
    record: 'Semifinal · 1-3 vs FPX',
    path: 'Grupos 1º · QF DAMWON 3-1 · SF FunPlus Phoenix 1-3',
    story:
      'Los vigentes. TheShy seguía siendo un 1v9 con Akali y Rookie no había bajado el nivel. FPX les ganó el tempo y el anillo se quedó en China, pero no en IG.',
    honors: ['Semifinalista', 'Vigentes campeones', 'TheShy all-pro'],
    players: {
      TheShy: {
        note: 'Akali que partía toplanes. El mismo monstruo de 2018; GimGoon no se escondió en semis.',
        award: 'Top del mundo',
      },
      Ning: { note: 'Qiyana de vigentes. Jungla de un anillo; Tian le ganó cada herald.' },
      Rookie: { note: 'Ryze y Akali. Mid de campeón; Doinb le cambió el draft entero.' },
      JackeyLove: { note: 'Xayah de semis. ADC de Incheon; Lwx cerró mejor las fights de FPX.' },
      Baolan: { note: 'Rakan de vigentes. Support de un título; Crisp fue el techo de 2019.' },
    },
  },
  'rng-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '2º LPL · Royal Never Give Up',
    record: 'Cuartos · 0-3 vs DK',
    path: 'Grupos 1º · QF DWG KIA 0-3',
    story:
      'Xiaohu en top, GALA hipercarry, Ming de shotcall. Ganaron su grupo y se toparon con los vigentes DAMWON. El 0-3 cerró la era RNG de Worlds sin anillo.',
    honors: ['Cuartos de final', '1º de grupos', 'GALA breakout'],
    players: {
      Xiaohu: { note: 'Gwen y Camille de top. El mid histórico de RNG se movió de calle; Khan era un finalista.' },
      Wei: { note: 'Xin Zhao de 1er seed. Jungla de grupos; Canyon le dio una clase de Worlds.' },
      Cryin: { note: 'Sylas de cuartos. Mid joven de un superteam; ShowMaker cerró la serie en tres mapas.' },
      GALA: {
        note: 'Aphelios y Draven. El ADC que sustituyó a Uzi y no se escondió; Ghost no le dio el 2v2.',
        award: 'ADC de RNG',
      },
      Ming: { note: 'Rakan de cuartos. Support de finales de LPL; BeryL jugaba otra competición.' },
    },
  },
  'c9-2021': {
    host: 'Worlds 2021 · Islandia',
    seed: '1º LCS · Cloud9',
    record: 'Cuartos · 0-3 vs Gen.G',
    path: 'Grupos 2º · QF Gen.G 0-3',
    story:
      'Perkz a Norteamérica. Blaber y Fudge armaron el mejor C9 de Worlds en años y Gen.G los barrió. El cuento LCS se acaba en cuartos, otra vez, pero el roster valía el viaje.',
    honors: ['Cuartos de final', '1º LCS', 'Perkz en C9'],
    players: {
      Fudge: { note: 'Gwen y Camille. Top de 1er seed LCS; Rascal le ganó el side sin discutir.' },
      Blaber: { note: 'Lee Sin de NA. Jungla de tempo; Clid le copió cada invade y lo hizo mejor.' },
      Perkz: {
        note: 'LeBlanc de C9. El import que iba a cambiar la LCS; Chovy no estaba, Bdd sí, y bastó.',
        award: 'Estrella LCS',
      },
      Zven: { note: 'Aphelios de cuartos. ADC veterano; Ruler era el mejor del mundo aquel mes.' },
      Vulcan: { note: 'Rakan de 1er seed. Support sucio y útil; Life no le dio el 2v2.' },
    },
  },
  'rge-2022': {
    host: 'Worlds 2022 · EE.UU.',
    seed: '1º LEC · Rogue',
    record: 'Cuartos · 0-3 vs Gen.G',
    path: 'Grupos 2º (grupo de T1) · QF Gen.G 0-3',
    story:
      'El 1er seed de Europa. Odoamne, Larssen y Trymbi le ganaron un mapa a T1 en grupos y se plantaron en cuartos. Gen.G los despertó 0-3. El mejor Rogue de Worlds y el 0-3 más frío de 2022.',
    honors: ['Cuartos de final', '1º LEC', 'Mapa vs T1 en grupos'],
    players: {
      Odoamne: { note: 'Aatrox de 1er seed. Top veterano; Doran le ganó el side en tres mapas.' },
      Malrang: { note: 'Viego de grupos. Jungla que le robó un mapa a T1; Peanut cerró cuartos.' },
      Larssen: {
        note: 'Azir del grupo de Faker. Mid de Europa; Chovy era un techo distinto.',
        award: 'Mid LEC',
      },
      Comp: { note: 'Zeri de 1er seed. ADC de grupos; Ruler no le dio una fight limpia.' },
      Trymbi: { note: 'Yuumi y Heimer. Support de un 2º de grupo; Lehends le ganó el draft entero.' },
    },
  },
  'lng-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '3º LPL · LNG Esports',
    record: 'Cuartos · 0-3 vs T1',
    path: 'Swiss 3-1 · QF T1 0-3',
    story:
      'Scout, Tarzan y GALA llegaron como el 3º de China y se toparon con el T1 que iba a levantar el anillo. El 0-3 fue limpio. LNG tenía nivel de semis; el bracket no.',
    honors: ['Cuartos de final', 'Swiss 3-1', 'Scout + GALA'],
    players: {
      Zika: { note: 'K\'Sante de Swiss. Top correcto; Zeus era un monstruo de final.' },
      Tarzan: { note: 'Vi y Lee Sin. Jungla de LPL de élite; Oner le ganó cada herald del 0-3.' },
      Scout: {
        note: 'Ahri de campeón en 2021. Mid de LNG; Faker estaba en modo anillo.',
        award: 'Mid de LNG',
      },
      GALA: { note: 'Zeri de cuartos. ADC de RNG/LNG; Gumayusi cerró las fights largas.' },
      Hang: { note: 'Rakan de Swiss. Support funcional; Keria jugaba otro juego.' },
    },
  },
  'gen-2023': {
    host: 'Worlds 2023 · Corea',
    seed: '1º LCK · Gen.G',
    record: 'Cuartos · 2-3 vs BLG',
    path: 'Swiss 3-0 · QF Bilibili Gaming 2-3',
    story:
      'El superteam. Chovy, Peyz, Peanut, Doran, Delight. Swiss perfecto y un 2-3 contra BLG que Corea todavía discute. Tenían el techo del torneo y se fueron en cuartos.',
    honors: ['Cuartos de final', '1º LCK · Swiss 3-0', 'El choke de 2023'],
    players: {
      Doran: { note: 'K\'Sante de 1er seed. Top que no se esconde; Bin le ganó el 5º mapa a la brava.' },
      Peanut: { note: 'Vi de Swiss 3-0. Jungla de sistema; Xun encontró más engages en el 2-3.' },
      Chovy: {
        note: 'Azir del mejor mid del mundo. Estadísticas de MVP; el Bo5 le volvió a pesar.',
        award: 'Mid del año',
      },
      Peyz: { note: 'Zeri de 1er seed. ADC de futuro; Elk cerró mejor el mapa 5.' },
      Delight: { note: 'Rakan de Swiss perfecto. Support de un superteam; ON fue más sucio cuando importaba.' },
    },
  },
  'fly-2024': {
    host: 'Worlds 2024 · Europa',
    seed: '1º LCS · FlyQuest',
    record: 'Cuartos · 1-3 vs Gen.G',
    path: 'Swiss 3-1 · QF Gen.G 1-3',
    story:
      'Bwipo, Inspired y un bot de Massu/Busio que nadie tenía como techo. NA llegó a cuartos creíble, robó un mapa a Gen.G y se fue de pie. El mejor Worlds de la LCS en años.',
    honors: ['Cuartos de final', '1º LCS', 'Massu breakout'],
    players: {
      Bwipo: {
        note: 'Camille de capitán. El top que arrastra a NA a cuartos y no se esconde contra Kiin.',
        award: 'Capitán',
      },
      Inspired: { note: 'Sejuani de import. Jungla de LEC en jersey LCS; Canyon era el techo del mundo.' },
      Quad: { note: 'Ahri de 1er seed. Mid coreano en NA; Chovy le dio una clase, no un paseo.' },
      Massu: {
        note: 'Ashe de cuartos. ADC que nadie esperaba a este nivel; Peyz cerró la serie.',
        award: 'Revelación NA',
      },
      Busio: { note: 'Rell de un 1-3 digno. Support de fe; Lehends no le regaló el 2v2.' },
    },
  },
  'tes-2024': {
    host: 'Worlds 2024 · Europa',
    seed: '2º LPL · Top Esports',
    record: 'Cuartos · 1-3 vs T1',
    path: 'Swiss 3-1 · QF T1 1-3',
    story:
      'JackeyLove, Meiko, 369, Tian y Creme. Un superteam LPL que robó un mapa al T1 campeón y se quedó a las puertas de semis. Creme no se escondió; Faker tampoco.',
    honors: ['Cuartos de final', '1 mapa vs T1', 'Creme breakout'],
    players: {
      '369': { note: 'K\'Sante de 2º seed. Top de JDG/TES; Zeus le ganó el side que importaba.' },
      Tian: { note: 'Xin Zhao de campeón en 2019. Jungla de élite; Oner estaba en modo anillo.' },
      Creme: {
        note: 'Ahri y Yone. Mid revelación de la LPL; Faker le respetó el 1 y cerró el 3.',
        award: 'Mid revelación',
      },
      JackeyLove: { note: 'Ashe de cuartos. ADC de IG/TES; Gumayusi cerró las fights largas.' },
      Meiko: { note: 'Rell de campeón en 2021. Support de un 1-3 digno; Keria jugaba la final en la cabeza.' },
    },
  },
}
