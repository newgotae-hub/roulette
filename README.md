# Randomly Pick

[한국어로 열기](https://randomly-pick.com/) · [Open in English](https://randomly-pick.com/en/)

Randomly Pick runs draws, builds teams and prepares tournaments in the browser. You can use it without signing in. Choose a language from the site menu. The repository contains the HTML, styles, browser scripts and generators for all 18 languages.

Open the [activity finder](https://randomly-pick.com/en/guides/which-random-tool-to-use/#choose) to try a group size before pasting a roster. For a workshop, [print a QR poster](https://randomly-pick.com/en/guides/#handouts) with up to four tools. A scan opens a fresh tool. To watch one live result together, share the host’s screen.

## Run a class tournament

1. Copy a roster from Excel or Google Sheets. Give people with the same name distinct IDs.
2. Paste the list into the [team generator](https://randomly-pick.com/en/team-generator/). Choose a random split or include scores to balance the teams.
3. Send the teams to the [bracket maker](https://randomly-pick.com/en/bracket-maker/) for a knockout event. Choose the [round-robin scheduler](https://randomly-pick.com/en/round-robin/) if every team should meet.
4. Print the schedule before play. Use the tournament file controls to keep a copy with the scores.

Try this two-column roster. Each row has a name and a score separated by a tab.

```tsv
Alex L	8
Lina	7
Sam P	5
Sam R	9
Jo	6
Min	7
```

## 학교 행사에서 쓰기

- **교실 게시용 안내판**  [QR 안내판 만들기](https://randomly-pick.com/guides/#handouts)에서 자주 쓰는 도구를 네 개까지 골라 PDF나 PNG로 저장하세요. QR 코드에는 명단이나 당첨 결과가 들어가지 않습니다.
- **수업 준비**  엑셀에서 명단을 복사해 [교실 자리 배치표](https://randomly-pick.com/seating-chart/)를 만들고, [발표 순서](https://randomly-pick.com/presentation-order/)를 정할 수 있습니다.
- **경품 추첨**  [응모권 만들기](https://randomly-pick.com/raffle-tickets/)에서 번호와 행사명을 입력해 절취형 PDF를 저장하세요. 배부하지 않은 번호를 뺀 뒤 추첨기로 넘기면 됩니다.
- **소규모 추첨**  [사다리타기](https://randomly-pick.com/ladder/)에서 참가자 8명을 붙여넣고 1등 1명과 2등 3명을 지정하세요. 네 명의 당첨 결과만 수령 확인표로 옮길 수 있습니다.

## Roster privacy

The tools process the roster in your browser. A transfer between tools uses browser storage and keeps the names out of the destination URL. Leave autosave off on shared devices. A downloaded file can contain the names you entered, so check it before sending it to anyone. See the [privacy notice](https://randomly-pick.com/en/privacy/) for details about storage, analytics and advertising.

## Local preview

Serve the repository root over HTTP so that root-relative asset URLs work. For example, with Python 3 installed, run

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/` or `http://127.0.0.1:4173/en/`. The static preview does not require a backend or a build. Use sample names when testing exports.

## Development checks

The standalone checks below run with Node.js. Run the ones that cover your changes from the repository root.

```sh
node scripts/check-team-clipboard.js
node scripts/check-bracket.js
node scripts/check-ladder-plan.js
node scripts/check-raffle.js
node scripts/check-initial-language.js
node scripts/validate-seo.js
```

When editing a generated page, update its shared template and localized copy first. For example, after changing the raffle ticket designer, run `node scripts/build-raffle.js` and then `node scripts/build-raffle.js --check`. Review the resulting diff and check a narrow screen and a right-to-left language. See [AGENTS.md](AGENTS.md) for this repository’s release procedure.
