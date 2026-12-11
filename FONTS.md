# invito 글꼴 라이선스

편집기 화면과 청첩장 본문에 쓰는 글꼴입니다. 모두 개인·상업적 이용이 가능한 무료 라이선스입니다. 글꼴 파일만 따로 파는 것은 허용되지 않습니다. 원문 라이선스는 `public/fonts/`에 함께 두었습니다.

## 청첩장 본문(꾸미기)에 추가한 한글 글꼴 5종

| 선택 이름 | 글꼴 | 라이선스 | 저작권 |
| --- | --- | --- | --- |
| Pretendard | Pretendard (Variable) | SIL Open Font License 1.1 | © 길형진 (orioncactus), with IBM Plex |
| 본고딕 | Noto Sans KR | SIL Open Font License 1.1 | © 2014–2022 Adobe, © 2014–2022 Google |
| 나눔명조 | Nanum Myeongjo | SIL Open Font License 1.1 | © 2010 Naver Corporation |
| 고운바탕 | Gowun Batang | SIL Open Font License 1.1 | © 2021 Yanghee Ryu |
| 마루부리 | MaruBuri (마루 부리) | SIL Open Font License 1.1 | © NAVER Corp., © NAVER Cultural Foundation |

이 다섯 글꼴은 Regular와 Bold(Pretendard는 Variable 웨이트)를 `public/fonts/`에 woff2로 넣었습니다. 한글 음절(U+AC00–U+D7A3)과 라틴·문장 부호를 담은 서브셋이며, 편집 미리보기와 게시된 청첩장이 같은 CSS `@font-face`를 씁니다.

## 이미 들어 있던 글꼴

| 글꼴 | 라이선스 | 파일 |
| --- | --- | --- |
| Cormorant Garamond | SIL Open Font License 1.1 | `cormorant-garamond-LICENSE.txt` |
| Pinyon Script | SIL Open Font License 1.1 | `pinyon-script-LICENSE.txt` |

본문의 기존 선택인 ‘명조’는 시스템/웹의 Noto Serif KR을 쓰고, ‘고딕’은 system-ui, ‘세리프’는 Cormorant를 씁니다.
