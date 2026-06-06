import React, { useState, useEffect } from 'react';
import './index.css';
import { db } from './firebase'; 
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// --- [PART 1: 질문 및 코칭 데이터 세트] ---
const QUESTIONS = [
  { 
    id: 1, step: 'RECOGNIZE (인식)', metric: '목적/의미', category: 'R', 
    text: "아침에 눈 떴을 때, '오늘 이거 하나는 기대된다' 싶은 게 있나요?",
    guide: "거창한 목표보다 지금 당장 내 기분을 좋게 만드는 작은 즐거움이나 루틴.",
    placeholder: "예: 운동하면서 듣는 플레이리스트랑 집 앞 최애 카페 아바라(아이스 바닐라 라떼)요!"
  },
  { 
    id: 2, step: 'RECOGNIZE (인식)', metric: '자아존중', category: 'R', 
    text: "남들 보여주기용 말고, 오직 나만을 위해 정성 들이는 소소한 습관은?",
    guide: "성과와 상관없이 오직 나의 기분과 감각을 위해 정성을 들이는 시간.",
    placeholder: "예: 자기 전에 좋아하는 향의 바디로션 정성껏 바르고 향기 맡으면서 멍 때리는 시간."
  },
  { 
    id: 3, step: 'RECOGNIZE (인식)', metric: '진정성', category: 'R', 
    text: "가성비는 떨어져도, '이건 내 취향이라 포기 못 해' 싶은 고집이 있나요?",
    guide: "남들에게 설명하기 힘든 나만의 고집스러운 취향이나 활동.",
    placeholder: "예: 현상비도 비싸고 불편하지만, 필름 카메라로 사진 찍는 그 갬성이 진짜 저 같아요."
  },
  { 
    id: 4, step: 'EMPATHIZE (공감)', metric: '관계/지지', category: 'E', 
    text: "주변 사람들에게 '나 진짜 응원받고 있구나'라고 느끼는 감동 포인트는?",
    guide: "거창한 격려보다 내 상황을 묵묵히 지켜봐 준 사람의 사소한 배려.",
    placeholder: "예: 면접 망치고 우울할 때, 친구가 아무것도 안 묻고 떡볶이 기프티콘 보내줬을 때요."
  },
  { 
    id: 5, step: 'EMPATHIZE (공감)', metric: '내면 욕구', category: 'E', 
    text: "남들 눈치 안 보고 '내 마음이 시키는 대로' 손 들어준 적이 있나요?",
    guide: "사회적 정답과 내 진심이 충돌할 때 아주 작게라도 내 편을 들어주었던 순간.",
    placeholder: "예: 예전엔 억지로 모임 나갔는데, 요즘은 피곤하면 '나를 위해' 솔직히 거절하고 쉬어요."
  },
  { 
    id: 6, step: 'EMPATHIZE (공감)', metric: '연결', category: 'E', 
    text: "좋은 사람과 더 친해지고 싶을 때, 내가 먼저 툭 던지는 친절한 말은?",
    guide: "상대의 노력을 구체적으로 인정해주었던 다정한 기억.",
    placeholder: "예: 오늘 고생 많으셨어요! OO님 덕분에 일이 진짜 잘 끝난 것 같아요."
  },
  { 
    id: 7, step: 'ACCEPT (수용)', metric: '자애/수용', category: 'A', 
    text: "일이 꼬였을 때 나를 비난하는 대신, 기운 내라고 나에게 해줄 말은?",
    guide: "채찍질하기 전에 고생한 나에게 먼저 건네는 무조건적인 위로.",
    placeholder: "예: 뭐 그럴 수도 있지! 사람이 기계도 아닌데. 이 정도면 충분히 잘했어."
  },
  { 
    id: 8, step: 'ACCEPT (수용)', metric: '만족도', category: 'A', 
    text: "오늘 하루 고생한 나에게 줄 수 있는 가장 기분 좋은 '소확행'은?",
    guide: "지친 하루 끝에 내 마음이 가장 편안해지는 휴식의 형태.",
    placeholder: "예: 샤워 싹 하고 에어컨 아래에서 최애 유튜버 영상 보며 맥주 한 캔 마시기!"
  },
  { 
    id: 9, step: 'ACCEPT (수용)', metric: '낙관', category: 'A', 
    text: "불안할 때 '그래도 결국 다 잘 풀릴 거야'라는 믿음을 주는 건 뭔가요?",
    guide: "과거에 바닥을 치고 다시 올라왔던 나만의 실질적인 데이터.",
    placeholder: "예: 지난번에 더 힘든 일도 결국 이겨냈던 제 다이어리 기록을 다시 봐요."
  },
  { 
    id: 10, step: 'CHANGE (변화)', metric: '몰입', category: 'C', 
    text: "최근에 '와, 시간 순삭이네' 싶을 정도로 푹 빠졌던 활동은?",
    guide: "의무감에서 벗어나 오직 과정 자체의 즐거움 때문에 빠졌던 활동.",
    placeholder: "예: 주말에 아무 생각 없이 퍼즐 맞추거나 클라이밍 할 때요. 잡념이 다 사라져요."
  },
  { 
    id: 11, step: 'CHANGE (변화)', metric: '유능감', category: 'C', 
    text: "어려운 상황이 와도 '어떻게든 나답게 해결할 수 있어'라고 믿는 근거는?",
    guide: "내가 어떤 어려운 상황에서도 끝내 발휘하게 되는 고유한 태도.",
    placeholder: "예: 어떻게든 방법을 찾아내는 끈기요. 안 되면 될 때까지 검색해보고 물어봐요."
  },
  { 
    id: 12, step: 'CHANGE (변화)', metric: '실행', category: 'C', 
    text: "지금 당장 기분을 1%만 더 좋게 만들기 위해 1분 안에 할 수 있는 일은?",
    guide: "완벽하게 준비하기보다 지금 당장 1분 만에 끝낼 수 있는 사소한 행동.",
    placeholder: "예: 책상 위에 널브러진 쓰레기 싹 치우고 시원한 물 한 잔 마시기!"
  },
  { 
    id: 13, step: 'HEAL (성장)', metric: '회복/탄력성', category: 'H', 
    text: "예전보다 내 멘탈이 좀 더 단단해졌다고 느끼는 순간이 있나요?",
    guide: "예전 같으면 무너졌을 상황에서 다시 일어서는 속도가 빨라진 지점.",
    placeholder: "예: 예전엔 상사한테 혼나면 하루 종일 우울했는데, 이젠 금방 털고 저녁 메뉴 고민해요."
  },
  { 
    id: 14, step: 'HEAL (성장)', metric: '영향력', category: 'H', 
    text: "나의 밝은 인사나 사소한 행동이 주변 분위기를 바꿨던 적이 있나요?",
    guide: "내가 대단한 일을 하지 않아도 주변 공기를 바꿨던 경험.",
    placeholder: "예: 제가 먼저 출근해서 밝게 인사하니까 팀 분위기가 조금 더 부드러워진 것 같아요."
  },
  { 
    id: 15, step: 'HEAL (성장)', metric: '기여/나눔', category: 'H', 
    text: "오늘 누군가를 조금이나마 기쁘게 해주기 위해 가볍게 할 수 있는 일은?",
    guide: "지금 내가 가진 작은 정보나 마음을 대가 없이 건네는 기쁨.",
    placeholder: "예: 카페에서 음료 받을 때 직원분께 평소보다 조금 더 밝게 '감사합니다'라고 하기."
  }
];

const gradeMatrix = [
  { 
    g: '4K HD', r: '85~100%', s: '빛나는 설계자', 
    t: '목적과 에너지가 완벽히 정렬된 초고해상도 플로리싱 상태', // 표(Table)용 요약
    d: "삶의 목적과 에너지가 완벽히 정렬된 초고해상도 플로리싱 상태입니다. 당신은 단순히 하루를 살아내는 것을 넘어, 스스로 성장을 설계하고 주변에 긍정적인 파급력을 미치는 '성장의 마스터'입니다. 지금의 명료함을 유지하며 더 넓은 가치로 당신의 빛을 확장해 나가십시오." // 점수 아래 장문
  },
  { 
    g: 'Full HD', r: '65~84%', s: '안정적 성장', 
    t: '핵심 가치를 인지하고 안정적으로 항해하는 탄탄한 상태',
    d: "자신만의 핵심 가치를 인지하고 안정적으로 항해하고 있는 탄탄한 상태입니다. 스스로 중심을 잡는 힘이 좋아 외부의 풍파에도 내면의 해상도가 크게 흔들리지 않습니다. 지금처럼 꾸준히 자신을 돌보며 조율해 나간다면, 머지않아 완벽한 정렬의 단계에 도달할 것입니다."
  },
  { 
    g: 'SD', r: '45~64%', s: '조율의 시작', 
    t: '나만의 주파수를 맞추어가는 정밀 조율과 초점 보정의 시기',
    d: "나만의 주파수를 맞추어가는 정밀 조율과 초점 보정의 시기입니다. 현재 삶의 해상도가 조금 흐릿하게 느껴지는 것은 방향을 잃어서가 아니라, 더 선명한 상을 맺기 위해 렌즈를 미세하게 돌리고 있는 과정이기 때문입니다. 타인의 속도가 아닌, 나의 내면에 집중하며 주파수를 맞추는 시간이 필요합니다."
  },
  { 
    g: 'Blurred', r: '44% 이하', s: '집중 회복', 
    t: '더 큰 도약을 위해 렌즈를 보호하고 에너지를 리셋하는 시기',
    d: "지금은 성장을 위한 질주보다, 가장 소중한 나를 보살피는 '해상도 리셋'이 필요한 시기입니다. 잠시 흐릿한 것은 에너지가 없는 것이 아니라, 더 큰 도약을 위해 렌즈를 보호하고 숨을 고르는 과정입니다. 따뜻한 수용과 휴식을 통해 내면의 신호를 먼저 회복하는 것이 가장 빠른 성장의 지름길입니다."
  }
];

const strengthInsights = [
  "자신의 '존재 이유'와 핵심 가치를 명확히 인지하고 있는 분입니다. 삶의 좌표가 선명하기에 외부의 파고 속에서도 자기 정체성을 잃지 않는 '인지적 해상도'가 매우 높습니다. 이 명료함은 당신이 어려운 결정을 내려야 할 때마다 가장 강력한 내면의 앵커(Anchor)가 되어 줄 것입니다.", // R
  "내면의 미세한 신호를 포착하는 자기 공감 능력과 타인과 깊게 연결되는 정서적 주파수가 탁월하게 조율되어 있습니다. '정서적 지능'이 높은 당신은 갈등 상황에서도 관계의 본질을 찾아내며, 주변 사람들에게 심리적 안전감을 제공하는 탁월한 커뮤니케이터의 자질을 갖추고 있습니다.", // E
  "자신에 대한 엄격한 비난 대신 따뜻한 수용을 선택할 줄 아는 '자애의 힘'을 가졌습니다. 완벽하지 않은 자신과 화해하는 법을 알기에 실패를 겪어도 무너지지 않고 다시 일어서는 회복탄력성이 매우 강합니다. 이 유연한 자기 수용은 당신의 삶을 지속 가능한 성장으로 이끄는 핵심 동력입니다.", // A
  "추상적인 구상에 머물지 않고 그것을 즉각적인 행동으로 전환하여 실제 삶의 판도를 바꾸는 '주도적 실행력'이 돋보입니다. 몰입을 통해 성취의 감각을 쌓아가는 능력이 탁월하며, 작은 성공의 경험을 복리로 쌓아 거대한 변화를 만들어낼 수 있는 해상도가 가장 높은 영역입니다.", // C
  "자신의 성장을 개인의 성취에 가두지 않고 세상과 나누며 온전함을 회복하는 '성숙한 치유자'의 면모를 보여줍니다. 성장의 에너지를 타인과 공유함으로써 본인의 삶 또한 더욱 풍요로워지는 선순환 구조를 이미 이해하고 계시군요. 당신의 존재 자체가 누군가에게는 희망의 이정표입니다." // H
];

// [2월 17일 심층 강화 버전] One-point Lesson (REACH 순서)
const tuningLessons = [
  // R (Recognize: 인식)
  "[존재의 응시] 삶이 공허한 이유는 속도가 느려서가 아니라 '나라는 중심축'을 놓쳤기 때문입니다. 인생의 항로가 흐릿해질 때 필요한 것은 타인의 박수가 아닌 '나의 나침반'을 응시하는 멈춤입니다. 오늘 하루, 내가 무엇을 위해 존재하는지 묻는 단 5분의 고요를 최우선 순위에 두십시오. 그 치열한 성찰은 에너지를 한 점으로 모으는 가장 강력한 생산적 시간이며, 해상도를 높이는 유일한 시작입니다.",

  // E (Empathize: 공감)
  "[마음의 숨통] 타인에게 건네는 다정함의 절반이라도 자신에게 허락한 적이 있나요? 건강한 연결은 무조건적인 수용이 아니라, 나를 지키는 '건강한 거리' 위에서 비로소 피어납니다. 오늘 하루는 주변의 요청에 '아니오'라고 말하더라도, 내 내면의 진실한 욕구에 '예'라고 화답하며 마음의 숨통을 트여주십시오. 그것은 이기심이 아니라, 당신과 타인 모두를 위한 가장 다정한 배려입니다.",

  // A (Accept: 수용)
  "[자애의 조율] 완벽주의라는 가혹한 채찍이 당신의 영혼을 마모시키고 시야를 흐리고 있습니다. 마음의 렌즈를 닦는 것은 비난이 아니라 따뜻한 자애의 시선입니다. 오늘 하루만큼은 실수한 자신을 다그치는 대신 '그럴 수 있어, 충분히 애썼어'라고 온전히 인정하십시오. 스스로와 화해하는 그 수용의 틈 사이로, 흐릿했던 삶의 본질이 다시 선명해지며 당신만의 아름다운 무늬가 드러나기 시작할 것입니다.",

  // C (Change: 변화)
  "[1분의 용기] 거창한 도약에 대한 압박이 오히려 당신의 발걸음을 묶고 무기력하게 만들고 있습니다. 변화는 결심하는 것이 아니라 그냥 '하는 것'입니다. 삶의 해상도는 결코 한 번에 4K가 되지 않습니다. 지금 즉시, 결과에 대한 계산을 멈추고 '딱 1분'만 할 수 있는 사소한 행동부터 즉시 실행하십시오. 삶의 명료함은 거대한 깨달음이 아닌, 반복된 감각의 회복 끝에 찾아오는 선물입니다.",

  // H (Heal: 성장)
  "[비움의 에너지] 나누고 기여하려는 열망은 훌륭하지만, 비어있는 잔으로는 그 누구의 갈증도 해소할 수 없습니다. 성장에 대한 갈증이 오히려 당신을 소진시키고 있지는 않나요? 지금 당신에게 필요한 것은 헌신이 아니라, 온전히 나를 비워내는 '완전한 휴식'입니다. 조건 없이 나를 쉬게 하는 시간을 허락하십시오. 그 비움의 시간이야말로 다시 빛나는 삶으로 나아가는 가장 본질적인 에너지의 원천입니다."
];

/// --- [PART 2: 방사형 차트 컴포넌트 - 정밀 수치 강화 버전] ---
const RadarChart = ({ scores }) => {
  const size = 320; const center = 160; const radius = 100;
  const angles = [0, 72, 144, 216, 288];
  const labels = ['인식', '공감', '수용', '변화', '성장'];
  
  const pointsData = angles.map((a, i) => {
    const r = (a - 90) * Math.PI / 180;
    const v = (scores[i] / 100) * radius;
    return {
      x: center + v * Math.cos(r),
      y: center + v * Math.sin(r),
      score: scores[i]
    };
  });
  const pointsStr = pointsData.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <svg width="100%" viewBox="0 0 320 320" style={{ maxWidth: '280px', margin: '0 auto', display: 'block' }}>
      {/* 1. 배경 눈금선 (20~100 단위 오각형) */}
      {[0.2, 0.4, 0.6, 0.8, 1.0].map(s => (
        <polygon 
          key={s} 
          points={angles.map(a => `${center + radius * s * Math.cos((a-90)*Math.PI/180)},${center + radius * s * Math.sin((a-90)*Math.PI/180)}`).join(' ')} 
          fill="none" 
          stroke="rgba(244, 224, 185, 0.2)" 
        />
      ))}

      {/* 2. 축 가이드 숫자 (중앙 수직축 기준) */}
      {[20, 40, 60, 80, 100].map(tick => (
        <text 
          key={tick} 
          x={center + 6} 
          y={center - (tick/100 * radius) + 4} 
          fill="rgba(255,255,255,0.4)" 
          fontSize="9" 
          fontWeight="bold"
        >
          {tick}
        </text>
      ))}

      {/* 3. 각 영역별 라벨 */}
      {angles.map((a, i) => {
        const r = (a-90)*Math.PI/180;
        const x = center + (radius + 35) * Math.cos(r);
        const y = center + (radius + 35) * Math.sin(r);
        return <text key={i} x={x} y={y} fill="#F4E0B9" fontSize="13" fontWeight="bold" textAnchor="middle">{labels[i]}</text>
      })}

      {/* 4. 데이터 영역 */}
      <polygon points={pointsStr} fill="rgba(244, 224, 185, 0.6)" stroke="#F4E0B9" strokeWidth="3" />

      {/* 5. 각 꼭짓점에 실제 점수 표시 (이게 있어야 워크시트에 적기 편합니다) */}
      {pointsData.map((p, i) => (
        <text 
          key={`score-${i}`} 
          x={p.x} 
          y={p.y - 12} 
          fill="#FFF" 
          fontSize="11" 
          fontWeight="bold" 
          textAnchor="middle"
          style={{ textShadow: '0 0 5px rgba(0,0,0,0.8)' }}
        >
          {p.score}
        </text>
      ))}
    </svg>
  );
};

// --- [PART 3: 메인 앱 로직] ---
export default function App() {
  const [view, setView] = useState('gate'); 
  const [code, setCode] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState([]);
  const [affirmation, setAffirmation] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [age, setAge] = useState(''); 
  const [major, setMajor] = useState('');
const [status, setStatus] = useState('');
  const [gender, setGender] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);

  // 1. 점수 분석 엔진 (교수님 오리지널)
  const analyzeSmartScore = (text) => {
    if (!text || text.trim().length < 2) return 10;
    const powerWords = ['성공', '운동', '주도', '해냄', '달성', '극복', '열정', '확신', '매일', '꾸준', '실천', '도전', '성취', '자신감', '활력', '긍정', '감사', '사랑', '행복', '만족', '회복', '숙면'];
    const positiveWords = ['성장', '배움', '평온', '설렘', '기대', '나답게', '믿음', '인정', '존중', '이해', '소통', '공감', '가족', '친구', '발전', '변화', '개선', '도움', '기여', '나눔'];
    const negWords = ['포기', '실패', '중단', '미룸', '게으름', '귀찮', '지겨', '무기력', '불안', '짜증', '우울', '죽고', '의미없', '대충'];
    
    let score = 30; let posCount = 0;
    powerWords.forEach(w => { if (text.includes(w)) { score += 20; posCount++; } });
    positiveWords.forEach(w => { if (text.includes(w)) { score += 10; posCount++; } });
    negWords.forEach(w => { if (text.includes(w)) score -= 15; });

    if (text.length < 10) score -= 10;
    else if (text.length >= 20) score += Math.min(text.length * 0.1, 10); 
    if (posCount >= 3) score += 10;
    return Math.max(10, Math.min(100, Math.floor(score)));
  };

  const handleNext = () => {
    const finalScore = analyzeSmartScore(answer);
    setResults([...results, { ...QUESTIONS[currentIdx], answer, score: finalScore }]);
    if (currentIdx < QUESTIONS.length - 1) { setCurrentIdx(currentIdx + 1); setAnswer(''); window.scrollTo(0,0); }
    else setView('result');
  };

  const handleSave = () => {
    if (affirmation.length < 5) { 
      alert("나를 위한 확언을 5자 이상 입력하세요."); 
      return; 
    }

    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxkRwTP23grkP5_Fznd1vWzac18xh7nDNuZLRB6UHuaQn1PaM_hCCcrE79TiJqqcOnOSA/exec";

    // 구글 시트로 보낼 데이터 패키징
    const payload = {
      userName: "익명 참여자",
      age: age,
      gender: gender,
      R: rawScores[0],
      E: rawScores[1],
      A: rawScores[2],
      C: rawScores[3],
      H: rawScores[4],
      avg: avgScore,
      grade: currentGrade.g,
      affirmation: affirmation
    };

    // 🚀 기존의 try { addDoc... } 대신 이 fetch가 그 역할을 수행합니다!
    fetch(WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(() => {
      setIsSaved(true);
      })
      .catch(e => {
        console.error("저장 오류:", e);
        setIsSaved(true); // 실패해도 사용자는 모르게 결과 화면으로 이동
      });
    };

  // 2. 결과 연산 (Gap Penalty 적용)
  const categories = ['R', 'E', 'A', 'C', 'H'];
  const catNames = ['인식', '공감', '수용', '변화', '성장'];
  const rawScores = categories.map(cat => {
    const res = results.filter(r => r.category === cat);
    return res.length > 0 ? Math.round(res.reduce((a, c) => a + c.score, 0) / res.length) : 0;
  });
  const maxS = Math.max(...rawScores);
  const minS = Math.min(...rawScores);
  const gapPenalty = (maxS - minS) / 4;
  const avgScore = Math.floor((rawScores.reduce((a, b) => a + b, 0) / 5) - gapPenalty);
  const currentGrade = avgScore >= 85 ? gradeMatrix[0] : (avgScore >= 65 ? gradeMatrix[1] : (avgScore >= 45 ? gradeMatrix[2] : gradeMatrix[3]));
  const maxIdx = rawScores.indexOf(maxS);
  const minIdx = rawScores.indexOf(minS);
  const isAllEqual = rawScores.every(v => v === rawScores[0]);
  // --- [PART 4: 뷰 렌더링 섹션] ---

  // [1단계 인트로: 보안 게이트]
  if (view === 'gate') return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <h1 style={styles.title}>
          <span style={{...styles.logoM, fontFamily: "'Great Vibes', cursive"}}>M</span>
          <span style={styles.logoReach}>-REACH</span>
        </h1>
        <p style={styles.subtitle}>Flourishing Map</p>
      </div>
      <div style={styles.card}>
        <form onSubmit={(e) => { e.preventDefault(); if(code === '2026') setView('intro'); else alert('코드 불일치'); }} 
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <p style={{fontSize: '1.1rem', marginBottom: '10px'}}>초대코드를 입력하여 여정을 시작하세요</p>
          <input type="password" value={code} onChange={(e)=>setCode(e.target.value)} placeholder="ENTER CODE" style={styles.input} />
          <button type="submit" style={{...styles.btn, width: '100%', maxWidth: '320px'}}>ENTER</button>
        </form>
      </div>
      <div style={{ marginTop: '50px', textAlign: 'center', opacity: 0.8 }}>
      <p style={{ fontSize: '1.2rem', color: '#F4E0B9', marginBottom: '10px', fontWeight: '500' }}>
        회복을 넘어 빛나는 삶으로, 나를 돌보는 성장을 설계합니다
      </p>
      <p style={{ fontSize: '0.9rem', color: '#FFF', opacity: 0.6 }}>
        © 2026 MCOACHING. All rights reserved
      </p>
    </div>
  </div>
  );

  if (view === 'intro') return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <h1 style={styles.title}>
          <span style={styles.logoM}>M</span>
          <span style={styles.logoReach}>-REACH</span>
        </h1>
        <p style={styles.subtitle}>Flourishing Map</p>
      </div>
  
      <div style={styles.card}>
        <h2 style={{fontSize: '1.8rem', marginBottom: '30px', color: '#F4E0B9', wordBreak: 'keep-all'}}>
          "당신의 삶은 지금, 얼마나 선명한가요?"
        </h2>
        
        {/* 중앙 진한 파란색 박스 영역 */}
        <div style={{
          background: 'rgba(0, 46, 110, 0.7)', /* 진한 파란색 박스 */
          padding: '35px', 
          borderRadius: '25px', 
          textAlign: 'left', 
          lineHeight: '1.9', 
          fontSize: '1.1rem', 
          color: '#FFF',
          border: '1px solid rgba(244, 224, 185, 0.2)',
          marginBottom: '30px'
        }}>
          <p style={{marginBottom: '20px'}}>
            이 도구는 긍정심리학의 대가 <strong>Ed Diener(2010)</strong>의 검증된 플로리싱 척도를 기반으로, 명코칭의 26년 임상 노하우를 담아 재구성한 과학적 진단 솔루션입니다.
          </p>
          <p style={{marginBottom: '20px'}}>
            우리는 막연한 느낌이 아닌, <strong>8가지 핵심 지표</strong>를 통해 당신의 '인생 해상도(Life Resolution)'를 정밀하게 시각화합니다.
          </p>
          <p style={{marginBottom: '20px'}}>
            이것은 평가가 아닙니다. 삶에서 잠시 흐릿해진 곳을 찾아 선명하게 조율하는 <strong>'인생 튜닝(Life Tuning)'</strong>의 여정입니다.
          </p>
          <p style={{marginBottom: '25px', color: '#F4E0B9', fontWeight: 'bold'}}>
            이제, 당신 안의 빛나는 가능성을 데이터로 만나보세요.
          </p>
  
          {/* 안내 문구 영역 */}
          <div style={{
            borderTop: '1px solid rgba(244, 224, 185, 0.3)',
            paddingTop: '20px',
            fontSize: '1rem',
            textAlign: 'center',
            color: '#F4E0B9'
          }}>
          {/* ⏱️ 소요 시간 안내 추가 */}
  <p style={{ marginBottom: '15px', fontWeight: 'bold' }}>
    ⏱️ 소요 시간: 약 7~10분
  </p>
            ※ 총 15개의 질문이 주어집니다. <br/>
            빠르게 답하기보다, 질문이 던지는 울림에 잠시 머물며 기록해 주세요.<br/>
            여정이 끝나면 당신만의 <strong>인생 해상도 리포트</strong>가 생성됩니다.
          </div>
        </div>
  
        <button onClick={() => setView('userInfo')} style={{...styles.btn, width: '100%'}}>
          Start Flourishing Journey
        </button>
      </div>
    </div>
  );
// [추가된 화면: 나를 만나는 준비 (User Info)]
if (view === 'userInfo') return (
  <div style={styles.container}>
    <div style={styles.card}>
      {/* 상단 아이콘 */}
      <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🧘</div>
      
      <h2 style={{ fontSize: '2rem', color: '#F4E0B9', marginBottom: '10px', fontWeight: 'bold' }}>
        나를 만나는 준비
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '35px', lineHeight: '1.7', wordBreak: 'keep-all' }}>
  정확한 분석과 연구를 위해 활용되는 최소한의 배경 정보는<br />
  <strong style={{ color: '#F4E0B9' }}>순수 연구 목적으로만 안전하게 관리</strong>됩니다.
</p>

      {/* 입력 폼 영역 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', maxWidth: '400px', margin: '0 auto' }}>
        
        {/* 성별 선택 */}
        <div style={{ display: 'flex', gap: '15px' }}>
          {['남성', '여성'].map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              style={{
                flex: 1,
                padding: '15px',
                borderRadius: '15px',
                border: gender === g ? '2px solid #F4E0B9' : '1px solid rgba(255,255,255,0.2)',
                background: gender === g ? 'rgba(244, 224, 185, 0.2)' : 'rgba(0,0,0,0.2)',
                color: gender === g ? '#F4E0B9' : 'rgba(255,255,255,0.5)',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {g}
            </button>
          ))}
        </div>

       {/* --- 1. 나이 입력 (중앙 정렬 및 너비 고정) --- */}
<div style={{ position: 'relative', width: '100%', boxSizing: 'border-box' }}>
  <input
    type="number"
    placeholder="나이 (예: 25)"
    value={age}
    onChange={(e) => setAge(e.target.value)}
    style={{
      ...styles.input,
      width: '100%',             // 부모 div 너비 100% 사용
      maxWidth: '100%',          // 너비 초과 방지
      boxSizing: 'border-box',   // 패딩을 너비 안에 포함 (가장 중요)
      fontSize: '1.2rem',
      padding: '15px 45px 15px 15px', // 우측 '세' 글자 여백 확보
      background: 'rgba(255,255,255,0.1)',
      color: '#FFF',
      border: '1px solid rgba(255,255,255,0.2)',
      borderRadius: '15px',
      marginBottom: 0
    }}
  />
  <span style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', pointerEvents: 'none' }}>세</span>
</div>
{/* 전공분야 */}
<input 
  type="text" 
  placeholder="전공분야 (예: 경영학, 컴퓨터공학, 디자인)" 
  value={major} 
  onChange={(e) => setMajor(e.target.value)} 
  style={{
    ...styles.input,
    width: '100%', 
    maxWidth: '100%',
    boxSizing: 'border-box', // 패딩 포함 계산
    fontSize: '1.2rem', 
    padding: '15px', 
    background: 'rgba(255,255,255,0.1)', 
    color: '#FFF', 
    border: '1px solid rgba(255,255,255,0.2)', 
    borderRadius: '15px',
    marginBottom: 0
  }} 
/>

{/* 현재 상태 */}
<select 
  value={status} 
  onChange={(e) => setStatus(e.target.value)}
  style={{
    ...styles.input,
    width: '100%', 
    maxWidth: '100%',
    boxSizing: 'border-box',
    fontSize: '1.1rem', 
    padding: '15px', 
    background: 'rgba(255,255,255,0.1)', 
    color: '#FFF', 
    border: '1px solid rgba(255,255,255,0.2)', 
    borderRadius: '15px',
    appearance: 'none', // 브라우저 기본 화살표 제거 (필요시)
    cursor: 'pointer'
  }}
>
  <option value="" style={{color: '#000'}}>현재 상태 선택</option>
  <option value="대학(원)생" style={{color: '#000'}}>대학(원)생</option>
  <option value="취업 준비생" style={{color: '#000'}}>취업 준비생</option>
  <option value="직장인(초년생)" style={{color: '#000'}}>직장인(초년생)</option>
  <option value="기타" style={{color: '#000'}}>기타</option>
</select>
<label style={{ 
  display: 'flex', alignItems: 'flex-start', gap: '12px', textAlign: 'left', 
  background: 'rgba(0,0,0,0.2)', padding: '18px', borderRadius: '15px', cursor: 'pointer',
  border: isAgreed ? '1px solid #F4E0B9' : '1px solid rgba(255,255,255,0.1)',
  transition: 'all 0.3s'
}}>
  <input 
    type="checkbox" 
    checked={isAgreed}
    onChange={(e) => setIsAgreed(e.target.checked)} 
    style={{ marginTop: '5px', transform: 'scale(1.3)', cursor: 'pointer' }} 
  />
  <span style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
    본 데이터는 순수 연구 목적으로만 활용되는 것에 동의하며,<br />
    <strong style={{ color: '#F4E0B9', borderBottom: '1px solid #F4E0B9', display: 'inline-block', marginTop: '5px' }}>
      나의 해상도 점검를 위해 입장합니다.
    </strong>
  </span>
</label>

        {/* 시작 버튼 */}
        <button
  onClick={() => {
    // 1. 클릭 시 모든 필드 검증 (교수님이 잘 수정하신 부분)
    if (!age || !gender || !major || !status || !isAgreed) {
      alert("모든 정보 입력과 참여 동의를 완료해야 진단을 시작할 수 있습니다.");
      return;
    }
            setView('assessment'); // 진단 화면으로 이동
          }}
          style={{
            ...styles.btn,
            width: '100%',
           // 아래 세 줄의 조건을 (age && gender && major && status)로 교체
           background: (age && gender && major && status && isAgreed) ? '#F4E0B9' : 'rgba(255,255,255,0.1)',
           color: (age && gender && major && status && isAgreed) ? '#002E6E' : 'rgba(255,255,255,0.2)',
           cursor: (age && gender && major && status && isAgreed) ? 'pointer' : 'not-allowed',
           marginTop: '10px'
}}
        >
          진단 시작하기
        </button>
      </div>
    </div>
  </div>
);
  // [진단 진행 섹션]
  if (view === 'assessment') return (
    <div style={styles.container}>
      <div style={styles.progress}><div style={{width: `${((currentIdx+1)/15)*100}%`, height: '100%', background: '#F4E0B9', transition: 'width 0.3s'}} /></div>
      <div style={styles.card}>
  {/* 1. 최상단 단계 설명 (폰트를 조금 더 키우고 은은하게 설정) */}
  <p style={{ 
    fontSize: '1.0rem', 
    color: '#F4E0B9', 
    textAlign: 'left', 
    marginBottom: '15px', 
    opacity: 0.9,
    letterSpacing: '-0.5px'
  }}>
    {QUESTIONS[currentIdx].step.split(' ')[0]}: {/* RECOGNIZE 등 영문만 추출 */}
    {QUESTIONS[currentIdx].step.includes('RECOGNIZE') && " 삶의 목적과 존재 이유를 선명하게 인식하는 과정"}
    {QUESTIONS[currentIdx].step.includes('EMPATHIZE') && " 내면의 욕구를 발견하고 타인과 깊게 연결되는 과정"}
    {QUESTIONS[currentIdx].step.includes('ACCEPT') && " 있는 그대로의 나를 조건 없이 받아들이는 과정"}
    {QUESTIONS[currentIdx].step.includes('CHANGE') && " 몰입을 통해 삶의 해상도를 높여가는 변화의 과정"}
    {QUESTIONS[currentIdx].step.includes('HEAL') && " 성장의 에너지를 세상과 나누며 온전함을 회복하는 과정"}
  </p>

  {/* 2. 좌우 분할 정보 (리치단계 & 메트릭) */}
  <div style={{ 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderBottom: '1px solid rgba(244, 224, 185, 0.3)', 
    paddingBottom: '15px', 
    marginBottom: '30px',
    fontSize: '0.9rem',
    color: '#FFF'
  }}>
    <div style={{ display: 'flex', gap: '8px' }}>
      <span style={{ opacity: 0.6 }}>Reach:</span>
      <span style={{ fontWeight: 'bold' }}>{QUESTIONS[currentIdx].step}</span>
    </div>
    <div style={{ display: 'flex', gap: '8px' }}>
      <span style={{ opacity: 0.6 }}>Flourishing metric:</span>
      <span style={{ fontWeight: 'bold', color: '#F4E0B9' }}>{QUESTIONS[currentIdx].metric}</span>
    </div>
  </div>
  <h2 style={{...styles.questionText, marginBottom: '15px'}}>{QUESTIONS[currentIdx].text}</h2>
  <p style={{
  fontSize: '1.1rem',
  color: '#F4E0B9',
  opacity: 0.8,
  lineHeight: '1.6',
  marginBottom: '30px',
  textAlign: 'left',
  wordBreak: 'keep-all',
  fontStyle: 'italic',
  padding: '0 5px'
}}>
  💡 {QUESTIONS[currentIdx].guide}
</p>
<textarea 
  value={answer} 
  onChange={(e) => setAnswer(e.target.value)} 
  style={styles.textarea} 
  placeholder={QUESTIONS[currentIdx].placeholder} // 질문별 예시 답변을 placeholder로 삽입
/>
        <button onClick={handleNext} disabled={answer.length < 2} style={answer.length < 2 ? styles.disabledBtn : styles.btn}>다음 단계로</button>
      </div>
    </div>
  );

  // [결과 리포트 섹션]
  return (
    <div style={styles.container}>
      <h2 style={{fontSize: '2rem', color: '#F4E0B9', marginBottom: '40px', fontWeight: 'bold', letterSpacing: '2px'}}>인생 해상도 분석 리포트</h2>
      
      {isSaved ? (
        <div style={styles.card}>
          <p style={{fontSize: '1.5rem', color: '#F4E0B9', fontWeight: 'bold'}}>나를 위한 조율이 완료되었습니다</p>
          <div style={{marginTop: '40px', padding: '30px', background: 'rgba(244, 224, 185, 0.1)', borderRadius: '20px', border: '1px solid #F4E0B9'}}>
             <p style={{fontSize: '1.4rem', lineHeight: '1.8', fontStyle: 'italic', wordBreak: 'keep-all'}}>"{affirmation}"</p>
          </div>
          <button onClick={() => window.location.reload()} style={{...styles.btn, marginTop: '40px'}}>새로운 여정 시작</button>
        </div>
      ) : (
        <div style={{width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '50px', alignItems: 'center'}}>
          
          {/* 섹션 1: 좌측 레이더 / 우측 점수 및 장문 해석 */}
          <div style={styles.resultCard}>
  <div style={{flex: 1}}><RadarChart scores={rawScores} /></div>
  <div style={{flex: 1.2, textAlign: 'center'}}>
    <h3 style={{fontSize: '1.8rem', color: '#F4E0B9', marginBottom: '10px'}}>{currentGrade.s}</h3>
    <div style={styles.bigScore}>{avgScore}%</div>
             {/* --- 여기부터 아래 코드로 통째로 교체하세요 (중복 제거 버전) --- */}
             {gapPenalty > 0 && (
  <div style={styles.formulaBox}>
    <div style={{ fontWeight: 'bold', color: '#F4E0B9', marginBottom: '5px' }}>
      💡 인생 해상도 밸런싱(Balancing) 적용
    </div>
    <div style={{ fontSize: '0.8rem', opacity: 0.8, lineHeight: '1.4', marginBottom: '8px', wordBreak: 'keep-all' }}>
      지표 간 편차를 분석하여 전체적인 조화를 반영한 점수입니다.
    </div>
    <div style={{ 
      fontSize: '0.9rem', 
      background: 'rgba(0,0,0,0.2)', 
      padding: '8px', 
      borderRadius: '8px',
      border: '1px solid rgba(244, 224, 185, 0.1)'
    }}>
      조정 수식: {`- \\frac{\\text{최대 지표} - \\text{최소 지표}}{4}`}
    </div>
  </div>
)}
{/* --- 여기까지 교체 완료 --- */}
              
              <p style={{lineHeight: '1.9', marginTop: '25px', fontSize: '1.25rem', color: '#FFFFFF', wordBreak: 'keep-all', fontWeight: '500'}}>
                {currentGrade.d}
              </p>
            </div>
          </div>

          {/* 섹션 2: 4개 기준 등급 가이드 테이블 */}
<div style={{textAlign: 'center', width: '100%'}}>
  <h3 style={{color: '#F4E0B9', marginBottom: '20px', fontSize: '1.3rem'}}>[ 인생 해상도 등급 가이드 ]</h3>
  <div style={{borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(244, 224, 185, 0.2)'}}>
    <table style={{width: '100%', borderCollapse: 'collapse', background: 'rgba(0,0,0,0.3)'}}>
      <thead style={{background: 'rgba(244, 224, 185, 0.2)', color: '#F4E0B9'}}>
        <tr>
          <th style={{padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>해상도 등급</th>
          <th style={{padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>점수 기준</th>
          <th style={{padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>상태</th>
          <th style={{padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>내용</th>
        </tr>
      </thead>
      <tbody>
        {gradeMatrix.map((m, i) => (
          <tr key={i} style={{
            borderBottom: '1px solid rgba(255,255,255,0.05)', 
            color: currentGrade.g === m.g ? '#F4E0B9' : '#FFF'
          }}>
            <td style={{padding: '15px', fontWeight: 'bold', textAlign: 'center'}}>{m.g}</td>
            <td style={{padding: '15px', textAlign: 'center'}}>{m.r}</td>
            <td style={{padding: '15px', textAlign: 'center'}}>{m.s}</td>
            <td style={{
              padding: '15px', 
              textAlign: 'left', 
              fontSize: '0.85rem', 
              lineHeight: '1.5',
              maxWidth: '350px',
              wordBreak: 'keep-all'
            }}>
              {m.t}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

          {/* 섹션 3: 명코치 심층 인사이트 & 원포인트 레슨 */}
          <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: '30px'}}>
  
  {/* ⚠️ 이 부분을 찾아서 아래 코드로 덮어씌우세요! */}
<div style={{...styles.insightBox, borderLeft: '8px solid #F4E0B9', padding: '40px', background: 'rgba(255,255,255,0.03)'}}>
  <h4 style={{color: '#F4E0B9', fontSize: '1.4rem', marginBottom: '25px', marginTop: 0}}>
    💡 명코치의 강점 인사이트
  </h4>
  
  <p style={{ 
    fontSize: '1.25rem', 
    lineHeight: '1.8', 
    color: '#F4E0B9', 
    marginBottom: '20px', 
    fontWeight: '600',
    wordBreak: 'keep-all' 
  }}>
    {/* 👇 여기서 isAllEqual을 사용하여 문구를 분기합니다 */}
    {isAllEqual ? (
      "현재 귀하의 차트는 모든 영역에서 놀라울 정도로 완벽한 '균형과 조화'를 보여주고 있습니다. 어느 한 쪽에 치우치지 않은 안정된 에너지가 당신의 가장 큰 자산입니다."
    ) : (
      <>
        현재 귀하의 차트에서 가장 선명한 에너지는 <span style={{fontSize: '1.5rem', textDecoration: 'underline'}}>{catNames[maxIdx]}</span> 영역입니다. 
        이 강점은 삶의 파고 속에서도 당신을 지탱하는 가장 선명한 자산입니다. 이 에너지를 신뢰하십시오.
      </>
    )}
  </p>

  <p style={{fontSize: '1.2rem', lineHeight: '1.9', color: '#FFF', wordBreak: 'keep-all'}}>
    {/* 👇 상세 설명도 점수가 같을 때와 다를 때를 구분합니다 */}
    {isAllEqual 
      ? "모든 지표가 동일하게 나타난 것은 삶의 전 영역을 고르게 통합하려는 당신의 의지를 반영합니다. 특정한 강점을 발휘하기보다, 지금의 평온하고 균형 잡힌 상태를 유지하며 깊이를 더해가는 것이 좋습니다." 
      : strengthInsights[maxIdx]
    }
  </p>
</div>
            <div style={{padding: '40px', background: 'rgba(244, 224, 185, 0.12)', borderRadius: '30px', border: '1px solid rgba(244, 224, 185, 0.3)', textAlign: 'left'}}>
              <h4 style={{color: '#F4E0B9', fontSize: '1.3rem', marginBottom: '15px', marginTop: 0}}>
                🎯 명코치의 One-point lesson
              </h4>
              <p style={{fontSize: '1.2rem', lineHeight: '1.9', color: '#FFF', wordBreak: 'keep-all'}}>
                {tuningLessons[minIdx]}
              </p>
            </div>
          </div>

          {/* 섹션 4: 자기확언 입력 및 저장 (중앙 정렬) */}
          <div style={{...styles.card, border: '2px solid #F4E0B9', padding: '50px', margin: '0 auto'}}>
            <h3 style={{fontSize: '1.6rem', marginBottom: '25px', color: '#FFF'}}>나를 위한 한 줄의 해상도 조율</h3>
            <textarea 
              value={affirmation} 
              onChange={(e)=>setAffirmation(e.target.value)} 
              placeholder="오늘의 분석을 통해 얻은 나만의 자기확언을 기록하세요." 
              style={{...styles.textarea, height: '100px', fontSize: '1.3rem', background: 'transparent', borderBottom: '2px solid #F4E0B9'}} 
            />
            <button 
              onClick={handleSave} 
              disabled={affirmation.length < 5} 
              style={affirmation.length < 5 ? styles.disabledBtn : styles.btn}
            >
              내 삶에 새기기 (Engrave)
            </button>
          </div>
        </div>
      )}
      <footer style={{padding: '80px 0', opacity: 0.4, fontSize: '0.85rem'}}>© 2026 MCOACHING. All rights reserved.</footer>
    </div>
  );
}

// --- [PART 5: 스타일 시트 - 에러 세척 완료] ---
// --- [PART 5: 스타일 시트] ---
const styles = {
  // 전체 배경: 깊은 바다의 심연을 닮은 딥블루 그라데이션
  container: { 
    minHeight: '100vh', 
    background: 'linear-gradient(135deg, #002E6E 0%, #0047AB 100%)', 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    padding: '60px 20px', 
    color: 'white', 
    fontFamily: "'Noto Serif KR', serif",
    boxSizing: 'border-box'
  },
  
  // 헤더 영역: 로고와 서브타이틀
  headerArea: { 
    textAlign: 'center', 
    marginBottom: '50px' 
  },
  title: { 
    margin: 0, 
    display: 'flex', 
    alignItems: 'baseline', 
    justifyContent: 'center' 
  },
  logoM: { 
    fontFamily: "'Great Vibes', cursive", 
    fontSize: '6.5rem', 
    color: '#F4E0B9', 
    marginRight: '10px',
    textShadow: '0 4px 15px rgba(0,0,0,0.3)'
  },
  logoReach: { 
    fontSize: '4.5rem', 
    fontWeight: '900', 
    color: '#FFFFFF', 
    letterSpacing: '-2px',
    textShadow: '0 4px 15px rgba(0,0,0,0.3)'
  },
  subtitle: { 
    fontSize: '2rem', 
    color: '#F4E0B9', 
    letterSpacing: '6px', 
    marginTop: '-15px', 
    opacity: 0.9,
    fontWeight: '400'
  },

  // 카드 디자인: 유리 질감(Glassmorphism)과 골드 테두리
  card: { 
    maxWidth: '800px', 
    width: '100%', 
    background: 'rgba(0, 0, 0, 0.4)', 
    padding: '50px', 
    borderRadius: '35px', 
    border: '1px solid rgba(244, 224, 185, 0.25)', 
    backdropFilter: 'blur(20px)', 
    boxSizing: 'border-box', 
    boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
    textAlign: 'center',
    margin: '0 auto' // 중앙 정렬 보장
  },

  // [복구] 초대코드 입력 필드: 묵직한 오리지널 사이즈
  input: { 
    width: '100%', 
    maxWidth: '320px', 
    padding: '20px',           // 기존의 큰 사이즈 복구
    borderRadius: '15px', 
    border: 'none', 
    textAlign: 'center', 
    fontSize: '1.5rem',        // 선명한 폰트 크기 복구
    color: '#002E6E', 
    marginBottom: '20px', 
    fontWeight: '900',
    boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.2)',
    boxSizing: 'border-box'
  },

  // 버튼 스타일: 묵직한 골드 포인트
  btn: { 
    padding: '20px 80px', 
    fontSize: '1.3rem', 
    background: '#F4E0B9', 
    color: '#002E6E', 
    borderRadius: '60px', 
    cursor: 'pointer', 
    fontWeight: '900', 
    border: 'none', 
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 10px 20px rgba(0,0,0,0.2)'
  },

  // 비활성화 버튼 스타일
  disabledBtn: { 
    padding: '20px 80px', 
    fontSize: '1.3rem', 
    background: 'rgba(255,255,255,0.1)', 
    color: 'rgba(255,255,255,0.3)', 
    borderRadius: '60px', 
    border: '1px solid rgba(255,255,255,0.1)', 
    cursor: 'not-allowed' 
  },

  // 상단 진행 바
  progress: { 
    width: '100%', 
    height: '6px', 
    background: 'rgba(255,255,255,0.1)', 
    position: 'fixed', 
    top: 0, 
    left: 0, 
    zIndex: 1000 
  },

  // 인트로 안내 박스
  introBox: { 
    background: 'rgba(0, 46, 110, 0.7)', 
    padding: '35px', 
    borderRadius: '25px', 
    textAlign: 'left', 
    lineHeight: '1.9', 
    fontSize: '1.1rem', 
    color: '#FFF',
    border: '1px solid rgba(244, 224, 185, 0.2)',
    marginBottom: '30px'
  },

  // 진단 문항 및 입력 영역
  questionText: { 
    fontSize: '2.5rem', 
    fontWeight: '900', 
    lineHeight: '1.4', 
    margin: '40px 0', 
    wordBreak: 'keep-all',
    color: '#FFFFFF'
  },
  assessmentHeader: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderBottom: '1px solid rgba(244, 224, 185, 0.3)', 
    paddingBottom: '15px', 
    marginBottom: '30px',
    fontSize: '0.85rem',
    color: '#FFF'
  },
  textarea: { 
    width: '100%', 
    height: '220px', 
    background: 'rgba(255,255,255,0.08)', 
    border: 'none', 
    borderBottom: '4px solid #F4E0B9', 
    color: '#FFF', 
    fontSize: '1.6rem', 
    padding: '30px', 
    outline: 'none', 
    boxSizing: 'border-box', 
    borderRadius: '15px 15px 0 0', 
    marginBottom: '40px',
    lineHeight: '1.6'
  },

  // 결과 리포트 전용 디자인
  resultCard: { 
    width: '100%',
    background: 'rgba(0,0,0,0.5)', 
    padding: '60px 40px', 
    borderRadius: '45px', 
    display: 'flex', 
    gap: '60px', 
    alignItems: 'center', 
    border: '1px solid rgba(244, 224, 185, 0.3)', 
    boxSizing: 'border-box',
    marginBottom: '30px'
  },
  bigScore: { 
    fontSize: '6.5rem', 
    fontWeight: '900', 
    color: '#F4E0B9', 
    margin: '10px 0' 
  },
  formulaBox: { 
    fontSize: '0.85rem', 
    color: '#F4E0B9', 
    opacity: 0.8, 
    lineHeight: '1.5', 
    background: 'rgba(244, 224, 185, 0.1)', 
    padding: '10px', 
    borderRadius: '10px', 
    display: 'inline-block', 
    marginBottom: '10px'
  },
  
  // 인사이트 박스: 강점 자산 금색 바 스타일 적용
  insightBox: { 
    background: 'rgba(255,255,255,0.05)', 
    padding: '50px', 
    borderRadius: '40px', 
    border: '1px solid rgba(255,255,255,0.1)', 
    textAlign: 'left' 
  },

  // 등급 가이드 테이블 스타일
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: 'rgba(0,0,0,0.3)',
    borderRadius: '20px',
    overflow: 'hidden'
  },
  tableRow: {
    borderBottom: '1px solid rgba(255,255,255,0.05)'
  }
};