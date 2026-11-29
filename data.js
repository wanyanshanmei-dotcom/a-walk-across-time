export const HISTORY_SOURCE = {
  label: 'Pingdingshan University · A concise chronology of Su Shi (Chinese)',
  url: 'https://fns.pdsu.edu.cn/info/1062/1655.htm',
};
const SONG_HISTORY = { label: 'History of Song, vol. 338 · Biography of Su Shi (Chinese)', url: 'https://zh.wikisource.org/wiki/%E5%AE%8B%E5%8F%B2/%E5%8D%B7338' };

function historical(year, score, place, title, facts, reflection, anchor = false) {
  return { id: 'su-' + year, year, age: year - 1037, score, place, title, facts,
    description: facts.join(' '), reflection, anchor, sources: [HISTORY_SOURCE, SONG_HISTORY] };
}

const historyEvents = [
  historical(1045, 61, 'Meishan', 'A story his mother told', [
    'His mother, Lady Cheng, taught him to read and told him about Fan Pang from the Book of the Later Han.',
    'The History of Song records their exchange about what kind of person he might become. The chronology gives his traditional age as ten. Here he is about eight, using the difference in calendar years.',
  ], 'Who gave you your earliest idea of the person you wanted to become?', true),
  historical(1054, 66, 'Meishan', 'Starting a family', [
    'Su Shi married Wang Fu of the Wang family of Qingshen. He was still years away from being known as Su Dongpo.',
    'The chronology records the marriage briefly. It leaves the feelings of those days to our imagination.',
  ], 'What did a milestone in other people’s eyes mean to you at the time?'),
  historical(1055, 72, 'Chengdu', 'Someone saw his potential', [
    'Su Shi visited Zhang Fangping in Chengdu and earned his recognition.',
    'Before making his name in the civil service examinations, he was already encountering a wider world through travel and meetings with older scholars.',
  ], 'Who believed you could do something well before you believed it yourself?'),
  historical(1056, 74, 'Meishan to Bianjing', 'Traveling to the exams with his father and brother', [
    'Su Shi and his younger brother Su Zhe traveled with their father, Su Xun, to Bianjing to sit the examinations.',
    'The capital was unfamiliar, the results uncertain. They set out with their writing.',
  ], 'How old were you when you first set out toward an uncertain result?'),
  historical(1057, 78, 'Bianjing and Meishan', 'Recognition and loss in the same year', [
    'Both brothers passed the imperial examinations that spring, and Ouyang Xiu praised Su Shi’s writing.',
    'Lady Cheng died in the fourth month. Su Shi returned home to mourn. A single point on the curve has to hold both recognition and grief.',
  ], 'How would you tell the story of a year that held both joy and loss?', true),
  historical(1059, 66, 'Meishan to Bianjing', 'A journey becomes a book', [
    'After mourning, Su Shi left for the capital again with his father and brother. Their writings along the way were collected as Writings from a Journey South.',
    'The chronology also records the birth of his eldest son, Su Mai, that year. Writing, travel, and fatherhood arrived in the same period of his life.',
  ], 'What journey has stayed with you because you wrote about it?'),
  historical(1060, 68, 'Bianjing', 'An appointment, and a pause', [
    'After arriving in the capital, Su Shi was appointed registrar of Fuchang County in Henan, though he never took up the post.',
    'The chronology preserves a pause between receiving an appointment and beginning the work.',
  ], 'Have you ever had to wait between being given a chance and actually beginning?'),
  historical(1061, 76, 'Bianjing to Fengxiang', 'From examinations to local government', [
    'Su Shi placed in the third rank in a special imperial examination and was appointed an assistant prefectural official in Fengxiang.',
    'He parted from Su Zhe in Zhengzhou and wrote a poem in reply to his brother’s recollection of Mianchi. He took up the post in the twelfth month.',
  ], 'What changed when you went from learning something to being responsible for it?', true),
  historical(1062, 69, 'Fengxiang and its counties', 'Seeing life beyond the page', [
    'Su Shi traveled to the counties of Baoji, Guo, Mei, and Zhouzhi to review prisoners’ cases.',
    'The History of Song also records his inquiry into the burden timber-raft transport placed on local people and his changes to those arrangements.',
  ], 'When did experience show you what your earlier education had missed?'),
  historical(1064, 71, 'Fengxiang to Chang’an', 'A friendship beyond official duties', [
    'Su Shi became friends with Wen Tong, known for his bamboo paintings. At the end of his term in Fengxiang, he went to Chang’an and visited Mount Li.',
    'The year marks the end of a post and a chapter in his life as a friend and an artist.',
  ], 'Who has helped you make room for other interests in a busy season?'),
  historical(1065, 33, 'Bianjing', 'A step forward at work, a loss at home', [
    'Back at court, Su Shi took up posts at the Drum Office for Appeals and in the Historiography Institute. Wang Fu died in the fifth month.',
    'A decade later, in Mizhou, he wrote a lyric to the tune Jiangchengzi about dreaming of her. The chronology keeps the poem and the loss in their respective years.',
  ], 'What experience took you a long time to find words for?', true),
  historical(1066, 25, 'Bianjing', 'The loss of his father', [
    'Su Xun died in the fourth month. Su Shi and Su Zhe then made arrangements for their father’s funeral.',
    'Within a few years he had lost his mother, his wife, and his father. The writer later known for his open outlook had lived through repeated bereavement.',
  ], 'In a difficult period, did you need company, time, or something else?', true),
  historical(1067, 30, 'On the road to Sichuan and in Meishan', 'Accompanying his father home', [
    'Su Shi and Su Zhe escorted their father’s coffin back to Sichuan.',
    'The chronology records a homeward journey shaped by their responsibility to the family.',
  ], 'If you set accomplishments aside for a moment, how would you describe what you are doing now?'),
  historical(1068, 53, 'Meishan to Chang’an', 'Setting out again with family', [
    'Su Shi married Wang Runzhi. In winter, he and Su Zhe took their families toward Bianjing and spent the New Year in Chang’an.',
    'Work and travel resumed while they were still living with their grief.',
  ], 'What is the smallest step that feels like a new beginning to you?', true),
  historical(1069, 61, 'Bianjing', 'Back at court amid disagreement', [
    'Su Shi returned to court in the second month and took up posts in the Historiography Institute and the office handling official appointments. Wang Anshi began introducing the New Policies.',
    'Political disagreements would shape where Su Shi served in the years ahead.',
  ], 'How do you make your voice heard when people around you see things differently?'),
  historical(1071, 56, 'Bianjing to Hangzhou', 'Leaving the capital to serve in Hangzhou', [
    'After speaking on court affairs and the New Policies, Su Shi took up a post as assistant prefect of Hangzhou.',
    'On the way he saw his brother, visited Ouyang Xiu, and met Zhang Lei. The move brought official disagreements and new encounters into the same journey.',
  ], 'What became important in your life after you left a place that once felt central?', true),
  historical(1073, 64, 'Hangzhou, Changzhou, and Runzhou', 'A lake in poetry and wells for the city', [
    'In Hangzhou, Su Shi helped Chen Xiang restore the six wells of Qiantang. He also took part in famine relief in Changzhou and Runzhou.',
    'His poem on West Lake in sunshine and rain is dated to this year. He wrote about the landscape while attending to the practical needs of people who lived there.',
  ], 'When has one of your interests become useful to someone else?'),
  historical(1075, 44, 'Mizhou', 'Writing about loss, ten years on', [
    'As prefect of Mizhou, Su Shi restored the Terrace of Detachment and wrote an essay about it.',
    'He also wrote his Jiangchengzi lyric about dreaming of his late wife, Wang Fu. Work, friendship, and remembrance all belong to this chapter.',
  ], 'What feeling did you only become ready to share years later?', true),
  historical(1076, 64, 'Mizhou', 'A Mid-Autumn poem for someone far away', [
    'Su Shi wrote his Mid-Autumn lyric to the tune Shuidiao Getou in Mizhou.',
    'At the end of the year he left Mizhou to await another appointment. A familiar lyric came out of a life often spent on the move.',
  ], 'If you could turn today into a sound, whom would you send it to?'),
  historical(1077, 73, 'Xuzhou', 'A city holds back the flood', [
    'Su Shi took up his post in Xuzhou in the fourth month. When the Yellow River breached its banks, he organized soldiers and residents to protect the city.',
    'The History of Song describes how they defended Xuzhou and built embankments. This turning point belonged to many people.',
  ], 'When did you feel that you and the people around you were accomplishing something together?', true),
  historical(1079, 14, 'Huzhou to Bianjing', 'Words bring trouble', [
    'Su Shi moved to Huzhou that spring. In the seventh month he was impeached over his writing, arrested, and imprisoned in what became known as the Crow Terrace Poetry Trial.',
    'He was released at the end of the year, given a demoted military title, and ordered to reside in Huangzhou.',
  ], 'If familiar life changed suddenly, what would you try to hold on to first?', true),
  historical(1080, 23, 'Huangzhou', 'Finding a place to live', [
    'Su Shi arrived in Huangzhou in the second month. He first stayed at Dinghui Monastery and later moved to Lingao Pavilion.',
    'The chronology records the moves. The curve’s gradual rise interprets what it might mean to begin settling again.',
  ], 'How has a room, a meal, or a small habit helped you through a difficult time?'),
  historical(1081, 34, 'Huangzhou', 'Farming the Eastern Slope', [
    'Su Shi farmed land on the Eastern Slope and continued work on writings about the Book of Changes and the Analects.',
    'Dongpo, meaning Eastern Slope, became the name by which many people know him. It came from a time when he needed to make a new livelihood.',
  ], 'When the larger situation was beyond your control, what small thing could you still do?'),
  historical(1082, 45, 'Huangzhou', 'Making art in difficult circumstances', [
    'Su Shi built Snow Hall and called himself the Recluse of the Eastern Slope. Two visits to Red Cliff prompted two prose poems and a lyric looking back on Red Cliff.',
    'His political circumstances remained difficult. The curve rises to suggest more room for livelihood, friendship, and creative work.',
  ], 'What did a hard period leave you that you still treasure?', true),
  historical(1084, 56, 'Huangzhou, Mount Lu, and Jinling', 'Leaving, and seeing a different side of the mountain', [
    'Su Shi was permitted to move to Ruzhou. On the way he visited Mount Lu and Stone Bell Mountain, and stopped in Jinling to see Wang Anshi.',
    'He wrote a poem on the wall of West Forest Temple and an account of Stone Bell Mountain. Former political opponents met again.',
  ], 'When have you come to see the same person or event differently?'),
  historical(1086, 79, 'Bianjing', 'Returning to public life', [
    'Su Shi rose to the post of drafting secretary, then became a Hanlin academician who drafted imperial edicts.',
    'He had reservations about Sima Guang’s wholesale repeal of the New Policies. Returning to office gave him another occasion to speak independently.',
  ], 'If an opportunity came around again, what would you keep and what would you change?', true),
  historical(1088, 54, 'Bianjing', 'Holding high office and wanting to leave', [
    'Criticized by both factions for his views, Su Shi asked again for a provincial posting. The request was denied.',
    'The curve dips to reflect the distance between holding a high office and feeling at ease in it.',
  ], 'Does what others call success match how it feels to you?', true),
  historical(1089, 65, 'Hangzhou', 'A familiar city in drought and famine', [
    'Su Shi returned as prefect of Hangzhou in the seventh month, when the area was suffering from drought and famine.',
    'He dredged waterways and used public works to provide relief. Returning to a familiar place brought new responsibilities.',
  ], 'If you returned to a familiar place, what would you do differently there?'),
  historical(1090, 75, 'Hangzhou', 'Dredging West Lake and leaving a causeway', [
    'Su Shi oversaw dredging of West Lake and the construction of embankments and bridges. The causeway later took his name.',
    'Heavy rain that autumn flooded the Lake Tai region, and he petitioned for relief. New needs followed a completed project.',
  ], 'What have you made that you hope will stay useful after you leave?', true),
  historical(1093, 34, 'Bianjing to Dingzhou', 'Saying goodbye again', [
    'Wang Runzhi died in the capital in the eighth month. In the ninth, Su Shi was sent to govern Dingzhou.',
    'The chronology’s brief entries hold both a change of post and the loss of someone close.',
  ], 'What sentence would you add if a single number could never tell this part of your story?', true),
  historical(1094, 29, 'Dingzhou to Huizhou', 'Sent farther from the capital', [
    'Demoted first to Yingzhou, Su Shi was reassigned before arrival to reside in Huizhou without the right to conduct official business. He arrived in the tenth month.',
    'His son Su Guo and Wang Chaoyun accompanied him. Companionship was part of this journey into exile.',
  ], 'Who walked alongside you when your life changed direction?', true),
  historical(1097, 18, 'Huizhou to Danzhou', 'Life after the sea crossing', [
    'Demoted again, Su Shi crossed the sea in the sixth month and arrived in Danzhou in the seventh.',
    'The chronology records a meeting with Su Zhe in Tengzhou en route. On the other side of the sea, Su Shi continued to live, write, and teach.',
  ], 'What familiar practice would you carry with you to an unfamiliar place?', true),
  historical(1099, 38, 'Danzhou', 'A student comes to learn', [
    'Jiang Tangzuo studied with Su Shi. Su Shi continued revising his works on the Book of Changes and the Analects and wrote a commentary on the Book of Documents.',
    'Even in exile, there was room for people to meet and learn from one another.',
  ], 'What would you pass on to the next person who comes this way?'),
  historical(1100, 65, 'Hainan to north of the Nanling Mountains', 'A way home across the sea', [
    'Su Shi received permission to leave Hainan. His appointments changed several times before he crossed the Nanling Mountains northward near the end of the year.',
    'Despite the difficulties that remained, a road home had opened.',
  ], 'How would you make room for another possibility today?', true),
  historical(1101, 50, 'Northbound journey and Changzhou', 'The last part of the journey', [
    'Su Shi became gravely ill on his way north and stopped in Changzhou. He resigned his post that summer and died soon afterward.',
    'The historical curve ends here. The final point gives the music a place to resolve.',
  ], 'Pause here for today. You can come back to add another experience.', true),
];

export const SU_SHI = { name: 'Su Shi', birthYear: 1037, deathYear: 1101,
  events: historyEvents, anchors: historyEvents.filter(event => event.anchor) };

export const EXAMPLE_PROFILE = {
  name: 'Your melody', currentAge: 30, kind: 'example',
  events: [
    { id: 'example-18', age: 18, score: 76, title: 'Leaving home for the first time', description: 'I got into the university I had hoped for and left home for the first time. I was excited and a little lost. Fictional example.', expression: 'flow' },
    { id: 'example-22', age: 22, score: 31, title: 'Unsure where to go next', description: 'At graduation, everyone seemed to have a plan. I was still figuring out what came next. Fictional example.', expression: 'rest' },
    { id: 'example-26', age: 26, score: 69, title: 'A new city starts to feel familiar', description: 'I made friends I could have dinner with and began to enjoy the life I was building. Fictional example.', expression: 'repeat' },
    { id: 'example-30', age: 30, score: 54, title: 'Giving this moment some time', description: 'A few things are on hold. Looking back, I can see how far I have already come. Fictional example.', expression: 'flow' },
  ],
};

export const EXPRESSION_NAMES = { flow: 'Flow', repeat: 'Echo', rest: 'Rest', accent: 'Accent' };
