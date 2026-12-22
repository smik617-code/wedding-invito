// 한국어 / 영어 표시 전환. 사용자가 입력한 이름·문구는 그대로 두고 기본 라벨만 바꿉니다.
export function langOf(s){
 const q=new URLSearchParams(location.search).get('lang');
 return q==='en'||q==='ko'?q:(s.lang==='en'?'en':'ko');
}
const EN={
 '참석 여부':'Kindly reply','축하의 글을 남겨 주세요':'Leave a note for the couple','신랑과 신부':'The couple','두 사람의 어린 시절':'When we were little',
 '인사말':'Our invitation','혼주 정보':'Our families','사진 한 장':'Photo','신랑·신부 소개':'About us','부모님의 편지':'Letters from our parents','달력':'The day',
 '갤러리':'Gallery','영상':'Film','예식장 약도':'Getting there','안내사항':'Good to know','계좌':'Gifts','연락처':'Contact','방명록':'Guestbook','하객 사진':'Guest photos',
 '마지막 인사':'Thank you','사전 인터뷰':'A few questions','연애 타임라인':'How we got here','함께한 시간':'Days together','화환 안내':'A gentle note','퀴즈쇼':'Couple Quiz','사진 한 장 2':'Photo',
 '지도에서 보기':'Open map','참석 여부 전하기':'Send RSVP','방명록 남기기':'Sign the guestbook','방명록 미리 보기':'Guestbook preview','복사':'Copy','복사하기':'Copy','복사됨':'Copied','계좌 안내':'Account',
 '전화':'Call','사진 남기기':'Share a photo','신랑':'Groom','신부':'Bride','신랑 아버지':"Groom's father",'신랑 어머니':"Groom's mother",'신부 아버지':"Bride's father",'신부 어머니':"Bride's mother",
 '아들':'Son','딸':'Daughter','장남':'Eldest son','차남':'Second son','막내아들':'Youngest son','장녀':'Eldest daughter','차녀':'Second daughter','막내딸':'Youngest daughter',
 '함께한 지':'Together for','일째':'days','신랑신부만 볼 수 있는 방명록이에요.':'Messages here are seen only by the couple.','방명록을 쓰면 여기에 모여요.':'Your messages will appear here.',
 '하객은 공유된 청첩장에서 방명록을 남길 수 있어요.':'Guests can sign the guestbook from the shared invitation.','예시':'Sample',
 '참석 응답이 마감되었어요':'RSVP is closed','응답 마감':'RSVP deadline','삭제':'Delete','이전':'Prev','다음':'Next',
 '예시 퀴즈':'Sample quiz','아직 등록된 퀴즈가 없어요.':'No quiz questions yet.','정답이에요!':'Correct!','아쉬워요!':'Not quite!',
 '다음 문제':'Next question','결과 보기':'See results','퀴즈 결과':'Quiz Result','다시 풀기':'Try again','정답':'Answer','내 선택':'Your pick'
};
export const tr=(lang,ko)=>lang==='en'?(EN[ko]??ko):ko;
export const weekdays=lang=>lang==='en'?['S','M','T','W','T','F','S']:[...'일월화수목금토'];
export const UI={
 ko:{day:'오늘은 저희 결혼식 날이에요',dayLead:'와 주셔서 고맙습니다. 길 안내와 주차 정보를 모아 두었어요.',parking:'주차',transit:'교통',notice:'안내',full:'청첩장 전체 보기',
  letterTo:'To.',letterFrom:'From.',letterSave:'이미지로 저장',letterOpen:'청첩장 보러 가기',sheetTitle:'참석 여부를 알려 주세요',sheetText:'식사와 좌석 준비에 큰 도움이 돼요.',sheetGo:'응답하기',sheetLater:'나중에 할게요',
  countdownLeft:d=>`결혼식까지 ${d}일 남았어요`,countdownToday:'오늘 결혼해요',countdownPast:d=>`결혼한 지 ${d}일째예요`},
 en:{day:'Today is our wedding day',dayLead:'Thank you for coming. Directions and parking are all here.',parking:'Parking',transit:'Getting here',notice:'Notes',full:'View the full invitation',
  letterTo:'To.',letterFrom:'From.',letterSave:'Save as image',letterOpen:'Open the invitation',sheetTitle:'Will you join us?',sheetText:'Your reply helps us plan seats and meals.',sheetGo:'Reply now',sheetLater:'Maybe later',
  countdownLeft:d=>`${d} days to go`,countdownToday:'Today is the day',countdownPast:d=>`Married for ${d} days`}
};
