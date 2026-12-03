스티커 오버레이

[설치 파일 만드는 법 - 개발자(배포하는 사람)용, 내 PC에 Node.js 설치 불필요]
1) GitHub에 새 저장소를 만들고 이 폴더의 내용을 올립니다.
2) 저장소의 Actions 탭 > "Build installers" > Run workflow 를 누릅니다.
   (v1.0.0 같은 태그를 만들면 Releases에 설치 파일이 자동으로 붙습니다)
3) 끝나면 Windows용 .exe, macOS용 .dmg 가 만들어집니다. package.json의 author, appId를 본인 것으로 바꾸세요.

[사용자]
설치 파일을 더블클릭해서 설치하고 실행하면 트레이 아이콘과 설정 창이 열립니다. 터미널은 필요 없습니다.
- Windows: SmartScreen 경고가 뜨면 "추가 정보" > "실행"
- macOS: 앱 우클릭 > 열기 (또는 시스템 설정 > 개인정보 보호 및 보안 > 그래도 열기)

[직접 실행해보기]
npm install
npm start

단축키: Ctrl/Cmd+Shift+B = 숨기기, Ctrl/Cmd+Shift+P = 일시정지
