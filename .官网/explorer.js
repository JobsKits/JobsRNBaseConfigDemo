const $ = id => document.getElementById(id)
// 列顺序和 preferences.js 的 languages 保持一致。包名、路径与命令不翻译。
const words = {
  lab: ["交互体验","Playground","互動體驗","སྤེལ་རེས་ཉམས་མྱོང་།","体験ラボ","Démonstration","Práctica","Ausprobieren","Демонстрация","체험하기"],
  labIntro: ["App 支持 iPhone 和 iPad。调整 iPad 窗口大小时，首页目录会自动重排。这里可以试用手机版布局，或在下方搜索 {n} 个入口。","The app runs on iPhone and iPad. The catalog adapts as you resize the iPad window. Try the phone layout here or search all {n} entries below.","App 支援 iPhone 和 iPad。調整 iPad 視窗大小時，首頁目錄會自動重排。這裡可以試用手機版面，或在下方搜尋 {n} 個入口。","མཉེན་ཆས་འདི་ iPhone དང་ iPad གཉིས་ཀར་སྤྱོད་ཐུབ། iPad ཡི་སྒེའུ་ཁུང་གི་ཆེ་ཆུང་བསྒྱུར་སྐབས་དཀར་ཆག་རང་འགུལ་གྱིས་སྒྲིག འདིར་ཁ་པར་གྱི་བཀོད་པ་ཚོད་ལྟ་བྱེད་པའམ་གཤམ་གྱི་རྣམ་གྲངས་ {n} ལས་འཚོལ།","iPhone と iPad に対応しています。iPad ではウインドウのサイズに合わせて一覧が整います。ここではスマートフォン版を試したり、下の一覧から {n} 件の項目を検索したりできます。","L’application fonctionne sur iPhone et iPad. Le catalogue s’adapte à la taille de la fenêtre sur iPad. Essayez la vue téléphone ou recherchez parmi les {n} entrées ci-dessous.","La app funciona en iPhone y iPad. El catálogo se adapta al tamaño de la ventana del iPad. Prueba la vista de teléfono o busca entre las {n} entradas de abajo.","Die App läuft auf iPhone und iPad. Auf dem iPad passt sich die Liste der Fenstergröße an. Hier kannst du die Smartphone-Ansicht testen oder unten {n} Einträge durchsuchen.","Приложение работает на iPhone и iPad. На iPad каталог подстраивается под размер окна. Попробуйте версию для телефона или воспользуйтесь поиском по каталогу из {n} пунктов ниже.","iPhone과 iPad에서 앱을 사용할 수 있습니다. iPad에서는 창 크기에 맞춰 목록이 재배치됩니다. 여기서 스마트폰 화면을 체험하거나 아래 목록에서 {n}개 항목을 검색하세요."],
  labHome: ["首页","Home","首頁","གཙོ་ངོས།","ホーム","Accueil","Inicio","Start","Главная","홈"],
  labRotate: ["拖动边框旋转，点此复位","Drag the frame to rotate. Tap to reset.","拖曳邊框旋轉，點此重設","མཐའ་འཐེན་ནས་སྐོར། མནན་ནས་བསྐྱར་སྒྲིག","枠をドラッグで回転、タップでリセット","Faites pivoter le cadre ou cliquez pour le réinitialiser","Arrastra el marco para girar o pulsa para restablecer","Zum Drehen Rahmen ziehen, zum Zurücksetzen klicken","Тяните за рамку для поворота. Нажмите для сброса.","테두리를 끌어 회전하고 눌러서 초기화하세요."],
  labGroup: ["全部分组","All groups","全部群組","ཚོགས་པ་ཚང་མ།","すべてのグループ","Tous les groupes","Todos los grupos","Alle Gruppen","Все группы","모든 그룹"],
  labSearch: ["搜索示例或路由","Search demos or routes","搜尋範例或路由","དཔེ་མཚོན་འཚོལ།","デモやルートを検索","Rechercher une démo","Buscar ejemplos o rutas","Beispiel oder Route suchen","Поиск примеров и путей","예제 또는 경로 검색"],
  labEmpty: ["没有匹配的示例","No matching demos","沒有符合的範例","མཐུན་པའི་དཔེ་མཚོན་མེད།","該当するデモがありません","Aucune démo trouvée","No hay resultados","Keine Treffer","Нет совпадений","일치하는 예제 없음"],
  labSource: ["查看源码","View source","查看原始碼","འབྱུང་ཁུངས་ལྟ།","ソースを見る","Voir le code","Ver código","Quellcode","Исходный код","소스 보기"],
  labMode: ["网页模拟","Web simulation","網頁模擬","དྲ་ངོས་ལད་ཟློས།","ウェブ上の再現","Simulation web","Simulación web","Websimulation","Веб-симуляция","웹 시뮬레이션"],
  labWeb: ["应用 Web 版","Web app","應用程式網頁版","དྲ་ངོས་མཉེན་ཆས།","ウェブ版","Application web","Aplicación web","Webanwendung","Веб-приложение","웹 앱"],
  labCaution: ["设备权限、原生服务和联网结果以实际运行环境为准。请使用示例数据。","Use sample data. Permissions, native services and network results depend on the actual device.","裝置權限、原生服務和連線結果以實際執行環境為準。請使用範例資料。","དཔེ་མཚོན་གྱི་གཞི་གྲངས་སྤྱོད། ཆོག་མཆན་དང་དྲ་རྒྱ་སྒྲིག་ཆས་ལ་རག་ལས།","サンプルデータをご利用ください。権限や通信、端末の機能は実機でご確認ください。","Utilisez des données fictives. Les autorisations, services natifs et connexions dépendent de l’appareil.","Usa datos de prueba. Los permisos, los servicios y la red dependen del dispositivo.","Bitte Beispieldaten verwenden. Berechtigungen, Systemdienste und Netzwerk auf dem Gerät prüfen.","Используйте тестовые данные. Разрешения, системные службы и сеть зависят от устройства.","예시 데이터를 사용하세요. 권한, 기기 기능, 네트워크 결과는 실제 기기에서 확인하세요."],
  labMore: ["同组示例","In this group","同組範例","ཚོགས་གཅིག་གི་དཔེ།","同じグループのデモ","Dans ce groupe","En este grupo","In dieser Gruppe","В этой группе","같은 그룹"],
  labGroups: ["功能分组","Groups","功能分組","སྡེ་ཚན།","グループ","Groupes","Grupos","Gruppen","Группы","그룹"],
  labDemos: ["示例入口","Demos","範例入口","དཔེ་མཚོན།","デモ","Exemples","Ejemplos","Beispiele","Примеры","예제"],
  lede: ["对照手机、桌面与鸿蒙宿主的 npm 依赖，查看各端实际锁定的版本。","Compare npm dependencies across mobile, desktop and HarmonyOS hosts.","比較行動裝置、桌面與鴻蒙主程式的 npm 相依項，查看各端鎖定的版本。","ལག་ཐོགས་དང་ཅོག་ངོས། HarmonyOS གཙོ་བོའི་ npm རྟེན་འབྲེལ་དང་པར་གཞི་བསྡུར།","モバイル、デスクトップ、HarmonyOS の各ホストで npm の依存関係と固定バージョンを比較します。","Comparez les dépendances npm et versions verrouillées sur mobile, ordinateur et HarmonyOS.","Compara las dependencias de npm y las versiones fijadas en móvil, escritorio y HarmonyOS.","npm-Abhängigkeiten und fixierte Versionen der Mobil-, Desktop- und HarmonyOS-Hosts vergleichen.","Сравните зависимости npm и закреплённые версии для мобильных, настольных и HarmonyOS-приложений.","모바일, 데스크톱 및 HarmonyOS 호스트의 npm 의존성과 고정 버전을 비교하세요."],
  hook: ["npm 安装成功并通过原有 postinstall 校验后同步。禁用脚本时手动生成。","After npm postinstall checks pass. Regenerate manually when scripts are disabled.","npm 安裝並通過 postinstall 檢查後同步。停用指令碼時請手動產生。","npm postinstall ཞིབ་བཤེར་རྗེས་གསར་བརྗེ། ཡིག་ཆ་བཀག་ན་ལག་བཟོ་གྱིས།","npm の postinstall 検証後に同期します。スクリプトが無効な場合は手動で生成してください。","Après vérification par npm postinstall. Génération manuelle si les scripts sont désactivés.","Tras comprobar npm postinstall. Genera manualmente si los scripts están desactivados.","Nach der npm-postinstall-Prüfung. Bei deaktivierten Skripten manuell erzeugen.","После проверки npm postinstall. Если скрипты отключены, создайте вручную.","npm postinstall 검사 후 동기화합니다. 스크립트가 꺼져 있으면 직접 생성하세요."],
  graph: ["依赖图谱","Dependencies","相依圖","རྟེན་འབྲེལ།","依存関係","Dépendances","Dependencias","Abhängigkeiten","Зависимости","의존성"],
  bazelSetup: ["准备依赖","Setup","準備依賴","གྲ་སྒྲིག","依存関係の準備","Préparation","Preparación","Vorbereitung","Подготовка","환경 준비"],
  bazelBuild: ["构建","Build","建置","བཟོ་སྐྲུན།","ビルド","Compilation","Compilación","Build","Сборка","빌드"],
  bazelCheck: ["校验（二选一）","Checks (choose one)","檢查（二選一）","ཞིབ་བཤེར། གཅིག་འདེམས།","検証（どちらか一方）","Vérification au choix","Verificación (elige una)","Prüfung (eine Option)","Проверка на выбор","검증 (하나 선택)"],
  bazelOther: ["单独构建","Other builds","單獨建置","ལོགས་སུ་བཟོ་སྐྲུན།","個別ビルド","Autres cibles","Otros destinos","Weitere Ziele","Другие цели","개별 빌드"],
  bazelOutput: ["构建产物","Build output","建置輸出","གྲུབ་འབྲས།","ビルド成果物","Fichiers générés","Resultados","Build-Ausgabe","Результат сборки","빌드 결과"],
  bazelHow: ["在工程根目录执行。prepare 通过 npm ci 按锁文件重新安装依赖。","Run from the project root. The prepare target uses npm ci to reinstall dependencies from the lockfile.","請在專案根目錄執行。prepare 透過 npm ci 依鎖定檔重新安裝相依套件。","ལས་གཞིའི་རྩ་བའི་སྣོད་ནང་ནས་ལག་བསྟར་བྱོས། prepare ཡིས་ npm ci བརྒྱུད་ནས་ package-lock.json ལྟར་དགོས་མཁོའི་ཐུམ་བུ་བསྐྱར་སྒྲིག་བྱེད།","プロジェクトのルートで実行します。prepare は npm ci でロックファイルに従って依存関係を再インストールします。","Exécutez les commandes à la racine du projet. La cible prepare réinstalle les dépendances avec npm ci selon le fichier de verrouillage.","Ejecuta los comandos desde la raíz del proyecto. El objetivo prepare usa npm ci para reinstalar las dependencias según el archivo de bloqueo.","Im Projektstamm ausführen. Das Ziel prepare installiert die Abhängigkeiten mit npm ci gemäß der Sperrdatei neu.","Запускайте из корня проекта. Цель prepare переустанавливает зависимости из файла блокировки с помощью npm ci.","프로젝트 루트에서 실행하세요. prepare는 npm ci로 잠금 파일에 맞춰 의존성을 다시 설치합니다."],
  bazelNative: ["原生应用","Native apps","原生應用程式","མ་ལག་གི་ཉེར་སྤྱོད།","ネイティブアプリ","Applications natives","Apps nativas","Native Apps","Нативные приложения","네이티브 앱"],
  bazelPrebuild: ["先用 Expo 为目标平台生成原生工程。iOS 构建需要 MacOS 和 Xcode。","Generate the native project for the target platform with Expo first. iOS builds require MacOS and Xcode.","先用 Expo 為目標平台產生原生專案。iOS 建置需要 MacOS 和 Xcode。","ཐོག་མར་ Expo བཀོལ་ནས་དམིགས་འབེན་མ་ལག་གི་ལས་གཞི་བཟོས། iOS ལ་ MacOS དང་ Xcode དགོས།","先に Expo で対象プラットフォームのネイティブプロジェクトを生成します。iOS のビルドには MacOS と Xcode が必要です。","Générez d’abord le projet natif de la plateforme cible avec Expo. La compilation iOS requiert MacOS et Xcode.","Primero genera el proyecto nativo de destino con Expo. La compilación para iOS requiere MacOS y Xcode.","Zuerst mit Expo das native Projekt für die Zielplattform erzeugen. Für iOS sind MacOS und Xcode erforderlich.","Сначала создайте нативный проект для своей платформы с помощью Expo. Для сборки под iOS нужны MacOS и Xcode.","먼저 Expo로 대상 플랫폼의 네이티브 프로젝트를 생성하세요. iOS 빌드에는 MacOS와 Xcode가 필요합니다."],
  sources: ["数据来源","Sources","資料來源","ཁུངས།","データソース","Sources","Fuentes","Quellen","Источники","출처"],
  catalog: ["组件目录","Components","元件目錄","གྲུབ་ཆའི་དཀར་ཆག","コンポーネント一覧","Catalogue de composants","Catálogo de componentes","Komponentenkatalog","Каталог компонентов","컴포넌트 목록"],
  system: ["跟随系统","System","跟隨系統","མ་ལག་ལ་བསྟུན།","システム","Système","Sistema","System","Система","시스템 설정"],
  day: ["白天","Light","白天","འོད་གསལ།","ライト","Clair","Claro","Hell","Светлая","라이트"],
  night: ["黑夜","Dark","黑夜","མུན་ནག","ダーク","Sombre","Oscuro","Dunkel","Тёмная","다크"],
  theme: ["主题","Theme","主題","བརྗོད་གཞི།","テーマ","Thème","Tema","Design","Тема","테마"],
  language: ["语言","Language","語言","སྐད་ཡིག","言語","Langue","Idioma","Sprache","Язык","언어"],
  declared: ["声明","Declared","宣告","གསལ་བསྒྲགས།","宣言","Déclarées","Declaradas","Deklariert","Заявлено","선언"],
  resolved: ["锁定","Resolved","鎖定","གཏན་འཁེལ།","固定","Résolues","Resueltas","Aufgelöst","Закреплено","고정"],
  copy: ["复制节点","Copy node","複製節點","ཚིགས་བཤུ།","ノードをコピー","Copier le nœud","Copiar nodo","Knoten kopieren","Копировать узел","노드 복사"],
  copied: ["已复制","Copied","已複製","འདྲ་བཤུས་ཟིན།","コピーしました","Copié","Copiado","Kopiert","Скопировано","복사됨"],
  search: ["搜索包名或版本","Search package or version","搜尋套件名稱或版本","ཐུམ་བུའམ་པར་གཞི་འཚོལ།","名前またはバージョンを検索","Chercher un paquet ou une version","Buscar paquete o versión","Paket oder Version suchen","Найти пакет или версию","패키지 또는 버전 검색"],
  all: ["全部节点","All nodes","全部節點","ཚིགས་ཚང་མ།","全ノード","Tous","Todos","Alle","Все","전체"],
  local: ["内部节点","Internal","內部節點","ནང་ཁུལ།","内部","Internes","Internos","Intern","Внутренние","내부"],
  other: ["其他节点","Other nodes","其他節點","གཞན།","その他","Autres","Otros","Andere","Прочие","기타"],
  direct: ["直接引入","Direct","直接引入","ཐད་ཀར།","直接","Directes","Directas","Direkt","Прямые","직접"],
  indirect: ["传递依赖","Transitive","間接相依","བརྒྱུད་ནས།","間接","Indirectes","Transitivas","Indirekt","Косвенные","간접"],
  scope: ["筛选节点","Filter nodes","篩選節點","ཚིགས་འདེམས།","ノードを絞り込む","Filtrer les nœuds","Filtrar nodos","Knoten filtern","Фильтр узлов","노드 필터"],
  nodes: ["个节点","nodes","個節點","ཚིགས།","ノード","nœuds","nodos","Knoten","узлов","개 노드"],
  edges: ["条关系","edges","條關係","འབྲེལ་བ།","エッジ","liens","enlaces","Kanten","связей","개 연결"],
  none: ["没有匹配的节点","No results","無相符節點","མ་རྙེད།","該当なし","Aucun résultat","Sin resultados","Keine Treffer","Нет результатов","결과 없음"],
  uses: ["依赖项","Requires","相依套件","རྟེན་བྱ།","依存先","Dépend de","Requiere","Benötigt","Зависит от","의존 대상"],
  used: ["使用方","Used by","使用方","སྤྱོད་མཁན།","利用元","Utilisé par","Usado por","Genutzt von","Используется","사용처"],
  deep: ["含间接关系","Include indirect","含間接關係","བརྒྱུད་འབྲེལ་ཚུད།","間接も含む","Inclure les liens indirects","Incluir indirectas","Indirekte einschließen","Включая косвенные","간접 포함"],
  hint: ["拖动旋转 · 点击节点切换","Drag to rotate · Select a node","拖曳旋轉 · 點選節點切換","འདྲུད་ནས་སྐོར། ཚིགས་འདེམས།","ドラッグで回転・タップで選択","Glisser pour tourner · Choisir un nœud","Arrastra para girar · Elige un nodo","Ziehen zum Drehen · Knoten auswählen","Тяните для поворота · Выберите узел","끌어서 회전 · 노드 선택"],
  empty: ["没有记录到这类关系","No links of this type recorded","未記錄此類關係","འབྲེལ་བ་མེད།","該当する関係なし","Aucun lien de ce type","No hay relaciones de este tipo","Keine solchen Verbindungen","Связей этого типа нет","해당 연결 없음"],
  missing: ["请加载当前工程的 .官网/Dependencies/graph.json","Open this project’s .官网/Dependencies/graph.json","請選取 graph.json","graph.json འདེམས།","graph.json を選択","Ouvrir graph.json","Abrir graph.json","graph.json öffnen","Откройте graph.json","graph.json 열기"],
  basis: ["清单与范围","Scope","清單與範圍","རྒྱ་ཁྱོན།","対象範囲","Périmètre","Alcance","Umfang","Область","범위"],
  verify: ["只读核对","Verify","唯讀檢查","ཞིབ་བཤེར།","読み取り専用の検証","Vérification","Verificación","Prüfung","Проверка","검증"],
  trigger: ["更新时机","Updates","更新時機","གསར་བརྗེ།","更新時期","Mises à jour","Actualización","Aktualisierung","Обновление","업데이트"],
  docs: ["工程资料","Project","專案資料","ལས་གཞི།","プロジェクト","Projet","Proyecto","Projekt","Проект","프로젝트"],
  noLock: ["没有完整锁图，仅展示清单声明。","No complete lock graph available. Showing declarations only.","鎖定圖不完整，僅顯示宣告。","གཏན་འཁེལ་མ་ཚང་། གསལ་བསྒྲགས་ཁོ་ན།","固定情報が不完全なため宣言のみ表示。","Verrouillage incomplet. Déclarations uniquement.","Bloqueo incompleto. Solo declaraciones.","Unvollständige Lockdatei. Nur Deklarationen.","Нет полного графа. Только объявления.","잠금 정보가 불완전하여 선언만 표시합니다."],
  first: ["回到顶部","Top","回到頁首","ཤོག་ངོས་ཀྱི་མགོར་ལོག","ページの先頭へ","Haut de page","Volver al inicio","Zum Seitenanfang","К началу страницы","맨 위로"],
  last: ["到达底部","Bottom","前往頁尾","ཤོག་ངོས་ཀྱི་མཐར་སྐྱོད།","ページの末尾へ","Bas de page","Ir al final","Zum Seitenende","В конец страницы","맨 아래로"],
  out: ["缩小","Zoom out","縮小","ཆུང་གཏོང་།","縮小","Réduire","Reducir","Verkleinern","Уменьшить","축소"],
  in: ["放大","Zoom in","放大","ཆེར་གཏོང་།","拡大","Agrandir","Ampliar","Vergrößern","Увеличить","확대"],
  reset: ["复位","Reset","重設","སླར་གསོ།","リセット","Réinitialiser","Restablecer","Zurücksetzen","Сбросить","초기화"],
  map: ["直连关系预览，左右方向键旋转，加减号缩放，Home 复位","Direct neighbors. Arrow keys rotate, + and − zoom, Home resets.","直連預覽。方向鍵旋轉，加減鍵縮放，Home 重設。","མདའ་རྟགས་ཀྱིས་སྐོར། + − ཆེ་ཆུང་། Home སླར་གསོ།","矢印で回転、＋と−で拡大縮小、Home でリセット","Flèches pour tourner, + et − pour zoomer, Home pour réinitialiser","Flechas para girar, + y − para acercar o alejar, Home para restablecer","Pfeile zum Drehen, + und − zum Zoomen, Home zum Zurücksetzen","Стрелки — поворот, + и − — масштаб, Home — сброс","화살표로 회전, +와 −로 확대 및 축소, Home으로 초기화"],
  details: ["最多展示六个直连节点，完整关系列于图下。","Up to six direct neighbors. See the full list below.","最多顯示六個直連節點，完整清單在下方。","ཐད་ཀར་འབྲེལ་བ་དྲུག་བར་སྟོན། ཐོ་ཚང་མ་གཤམ་དུ་ཡོད།","直接の関係を最大 6 件表示。全件は下の一覧へ。","Jusqu’à six voisins directs. Liste complète ci-dessous.","Hasta seis nodos directos. Lista completa debajo.","Bis zu sechs direkte Nachbarn. Vollständige Liste unten.","До шести соседей. Полный список ниже.","직접 연결된 노드 최대 6개. 전체 목록은 아래에 있습니다."],
  notes: ["声明包含宿主、工作区与本地文件包的运行、开发、可选和同伴依赖。直接依赖以宿主清单为准。 锁定关系按 npm 安装位置解析。同名包以版本和实例区分，含平台可选项，不代表当前机器已安装。","Includes runtime, development, optional and peer dependencies of the host, workspaces and local packages. Direct links start at the host. Locked versions distinguish npm paths and instances. Platform-specific optional packages may not be installed.","含主程式、工作區及本機套件的執行、開發、選用和同儕相依項。直接相依以主程式為準。鎖定關係按 npm 安裝路徑、版本和實例區分，平台選用項目不一定已安裝。","གཙོ་བོ་དང་ལས་ཁུལ། ས་གནས་ཀྱི་ཐུམ་བུའི་འཁོར་སྐྱོད་དང་གསར་སྤེལ། འདེམས་རུང་དང་མཉམ་གནས་ཚུད། ཐད་ཀར་འབྲེལ་བ་གཙོ་བོ་ནས་ལེན། npm འཇོག་གནས་དང་པར་གཞི་ལྟར་དབྱེ། འདེམས་རུང་ཚང་མ་བསྒྲིགས་པ་མིན།","ホスト、ワークスペース、ローカルパッケージの実行、開発、任意、ピア依存を含みます。直接依存はホストの宣言から取得し、固定関係は npm のパス、バージョン、インスタンスで区別します。環境別の任意パッケージは未導入の場合があります。","Inclut les dépendances d’exécution, de développement, facultatives et paires de l’hôte, des espaces et des paquets locaux. Les liens directs partent de l’hôte. Les versions verrouillées distinguent chemins et instances npm. Les options propres aux plateformes ne sont pas forcément installées.","Incluye dependencias de ejecución, desarrollo, opcionales y pares del proyecto, espacios de trabajo y paquetes locales. Los enlaces directos parten del proyecto. Las versiones fijadas distinguen rutas e instancias npm. Los paquetes opcionales de cada plataforma no siempre están instalados.","Laufzeit-, Entwicklungs-, optionale und Peer-Abhängigkeiten von Host, Arbeitsbereichen und lokalen Paketen. Direkte Bezüge ab Host. Fixierte Versionen nach npm-Pfad und Instanz. Plattformspezifische Optionen sind nicht unbedingt installiert.","Учтены рабочие, отладочные, необязательные и одноранговые зависимости приложения, рабочих областей и локальных пакетов. Прямые связи идут от приложения. Версии различаются по пути и экземпляру npm. Платформенные опции могут быть не установлены.","호스트, 워크스페이스, 로컬 패키지의 실행, 개발, 선택 및 피어 의존성을 포함합니다. 직접 의존성은 호스트 기준이며 npm 경로와 인스턴스별로 고정 버전을 구분합니다. 플랫폼별 선택 패키지는 설치되지 않았을 수 있습니다."],
  optional: ["未解析的可选引用","Unresolved optional references","未解析的選用參照","ཐག་མ་ཆོད་པའི་འདེམས་རུང་འབྲེལ་བ།","未解決の任意参照","Références facultatives non résolues","Referencias opcionales sin resolver","Nicht aufgelöste optionale Verweise","Неразрешённые необязательные ссылки","미해결 선택 참조"],
  hosts: ["包含根工程及 jobsRNPlatforms 登记的独立 npm 宿主。原生 Pods、Gradle 和 OHPM 不计入此图。","Includes the root and independent npm hosts registered in jobsRNPlatforms. Native Pods, Gradle and OHPM are excluded.","包含根專案及 jobsRNPlatforms 登記的獨立 npm 主程式，不含原生 Pods、Gradle 及 OHPM。","རྩ་བའི་ལས་གཞི་དང་ jobsRNPlatforms ནང་གི་ npm གཙོ་བོ་ཚུད། Pods དང་ Gradle དང་ OHPM མི་ཚུད།","ルートと jobsRNPlatforms に登録済みの独立 npm ホストを含みます。ネイティブの Pods、Gradle、OHPM は対象外です。","Inclut la racine et les hôtes npm indépendants de jobsRNPlatforms, hors Pods natifs, Gradle et OHPM.","Incluye la raíz y los proyectos npm independientes de jobsRNPlatforms. Se excluyen Pods nativos, Gradle y OHPM.","Enthält Hauptprojekt und eigenständige npm-Hosts aus jobsRNPlatforms, ohne native Pods, Gradle oder OHPM.","Учтены корневой проект и отдельные npm-приложения из jobsRNPlatforms. Исключены нативные Pods, Gradle и OHPM.","루트와 jobsRNPlatforms에 등록된 독립 npm 호스트를 포함하며 네이티브 Pods, Gradle 및 OHPM은 제외합니다."]
}
const t = key => words[key][prefs.languages.indexOf(document.documentElement.lang)]
function scopeNotes() {
  const source = data.notes || []
  if (!source.length || document.documentElement.lang === 'zh-CN') return source
  const lines = [t('notes'), t('hosts')]
  const count = source.join(' ').match(/可选引用共 (\d+) 条/)?.[1]
  if (count) lines.push(t('optional') + ' · ' + count)
  return lines
}
let data, graph, internal, current, mode='declared', side='down', links, matches, selected, copyTimer
const scene = createScene($('map'),name=>choose(name,true))
function badge(node) {
  return graph.versions?.[node] || ''
}
function fit() {
  const el = document.querySelector('h1')
  el.style.fontSize=''
  for(let step=0;step<4 && el.scrollWidth>el.clientWidth;step++) {
    el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth-.65)+'px'
  }
}
function limits() {
  const max = document.documentElement.scrollHeight - innerHeight
  $('jump').hidden=max<=1
  $('first').disabled=scrollY<=1
  $('last').disabled=scrollY>=max-1
}
function translate() {
  document.querySelectorAll('[data-t]:not(.phone-app *)').forEach(el=>el.textContent=t(el.dataset.t))
  for (const key of ['language','theme','map','scope','search','first','last','in','out','reset']) {
    $(key).setAttribute('aria-label', t(key))
    $(key).title=t(key)
  }
  $('search').placeholder=t('search')
  document.querySelector('.legend').title=t('details')
  const locale = document.querySelector('.locale')
  locale.textContent = $('language').querySelector('[lang="' + document.documentElement.lang + '"]').textContent.split(' ').slice(1).join(' ')
  if (graph) {
    // 仅更新说明，避免重建图谱、重置筛选或滚动位置。
    renderStats()
    renderMeta()
    renderLinkLabels()
    if (!matches.length) $('results').textContent=t('none')
    if (!$('related').children.length) $('related').textContent=t('empty')
  }
  fit()
  limits()
}
function setMode(next) {
  mode=next
  graph = next==='resolved' ? data.resolved : data
  internal = new Set(graph.internal || data.internal)
  links = new Map(graph.nodes.map(name=>[name,{up:[],down:[]}]))
  for (const [from,to] of graph.edges) {
    links.get(from).down.push(to)
    links.get(to).up.push(from)
  }
  if (!links.has(current)) {
    const score = name => {
      const {up,down} = links.get(name)
      return (internal.has(name)?5:0) + (up.length && down.length ? 8 : 0) + Math.min(6,up.length+down.length)
    }
    current = graph.nodes.reduce((a,b)=>score(a)>=score(b)?a:b)
  }
  $('scope').value='all'
  $('search').value=''
  $('scope').querySelector('[value=direct]').hidden = !graph.direct
  $('scope').querySelector('[value=indirect]').hidden = !graph.direct || next!=='resolved'
  side = links.get(current).down.length ? 'down':'up'
  refresh()
}
function renderStats() {
  $('resolved').hidden = !data.resolved
  for (const key of ['declared','resolved']) $(key).setAttribute('aria-pressed',String(mode===key))
  $('stats').textContent = `${graph.nodes.length} ${t('nodes')}  ·  ${graph.edges.length} ${t('edges')}`
  $('notes').textContent = [...scopeNotes(),...(!data.resolved?[t('noLock')]:[])].join(' ')
}
function refresh() {
  renderStats()
  filter()
  describe()
}
function button(name) {
  const b = document.createElement('button')
  b.textContent=name
  b.title = [name,badge(name)].filter(Boolean).join(' · ')
  b.onclick=()=>choose(name,true)
  return b
}
function filter() {
  if(!graph) return
  const q = $('search').value.trim().toLowerCase()
  const scope = $('scope').value
  const direct = new Set(graph.direct)
  matches = graph.nodes.filter(name=>{
    if (scope==='local'&&!internal.has(name) || scope==='other'&&internal.has(name)) return false
    if (scope==='direct'&&!direct.has(name)) return false
    if (scope==='indirect'&&(direct.has(name)||!links.get(name).up.length)) return false
    return !q || (name+' '+badge(name)).toLowerCase().includes(q)
  })
  $('total').textContent=matches.length
  selected = null
  const list=$('results')
  list.replaceChildren(...matches.map(name=>{
    const b=button(name)
    b.textContent=''
    const span=document.createElement('span')
    span.textContent=name
    b.append(span)
    if(internal.has(name)) b.className='local'
    if(name===current) { b.setAttribute('aria-current','true');selected=b }
    const small=document.createElement('small')
    small.textContent=links.get(name).down.length+' ↗'
    b.append(small)
    b.onclick=()=>choose(name,false,b)
    return b
  }))
  list.scrollTop=0
  if (selected && !q) {
    list.scrollTop=selected.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/2+selected.offsetHeight/2
  }
  if (!matches.length) list.textContent=t('none')
}
function choose(name,fromChart,b) {
  current=name
  if (!links.get(name)[side].length) side=side==='up'?'down':'up'
  if(fromChart) {
    if (!matches.includes(name)) {
      $('search').value=''
      $('scope').value='all'
      filter()
    }
    b=$('results').children[matches.indexOf(name)]
    if(b) {
      const box=$('results').getBoundingClientRect()
      $('results').scrollTop+=b.getBoundingClientRect().top-box.top-box.height/2+b.offsetHeight/2
    }
  }
  selected?.removeAttribute('aria-current')
  selected=b
  selected?.setAttribute('aria-current','true')
  describe()
}
function related(dir) {
  const seen=new Set([current])
  for (const name of seen) {
    for (const item of links.get(name)[dir]) seen.add(item)
    if (!$('deep').checked) break
  }
  seen.delete(current)
  return [...seen]
}
function renderLinkLabels() {
  let visible
  for(const key of ['down','up']) {
    const list=related(key)
    $(key).textContent=t(key==='down'?'uses':'used')+'  '+list.length
    $(key).setAttribute('aria-pressed',String(side===key))
    if (side === key) visible = list
  }
  return visible
}
function showLinks() {
  const list = renderLinkLabels()
  $('related').replaceChildren(...list.map(button))
  if(!list.length) $('related').textContent=t('empty')
  $('related').scrollTop=0
}
function renderMeta() {
  const type=internal.has(current)?'local':'other'
  const spec=data.specs?.find(row=>row.name===current)
  $('meta').textContent=[t(type),badge(current)].filter(Boolean).join(' · ')
  if (spec?.path) {
    const a = document.createElement('a')
    a.href = 'https://github.com/JobsKits/JobsRNBaseConfigDemo/blob/main/'+spec.path.split('/').map(encodeURIComponent).join('/')
    a.textContent = spec.path+' ↗'
    a.target='_blank'
    a.rel='noopener noreferrer'
    $('meta').append(' · ',a)
  }
}
function describe() {
  clearTimeout(copyTimer)
  $('copy').textContent=t('copy')
  $('name').textContent=current
  renderMeta()
  const {down,up}=links.get(current)
  const list=[{name:current}]
  for(let i=0;i<6;i++) for(const [kind,name] of [['up',up[i]],['down',down[i]]]) {
    if(name && list.length<7 && !list.some(item=>item.name===name)) list.push({kind,name})
  }
  scene(list)
  showLinks()
}
function start(value) {
  if(value?.schemaVersion!==1 || !value.nodes?.length || !Array.isArray(value.internal)) throw Error('Unsupported graph')
  for(const group of [value,value.resolved].filter(Boolean)) {
    const nodes=new Set(group.nodes)
    if (!nodes.size || nodes.size!==group.nodes.length || !group.nodes.every(n=>typeof n==='string') ||
        !group.edges.every(([a,b])=>nodes.has(a)&&nodes.has(b))) throw Error('Invalid edges')
  }
  data=value
  $('notice').hidden=true
  setMode('declared')
  limits()
}
$('copy').onclick=async()=>{
  if(!graph) return
  const raw=JSON.stringify({name:current,mode,version:badge(current),...links.get(current)},null,2)
  try { await navigator.clipboard.writeText(raw) }
  catch { window.prompt(t('copy'),raw);return }
  $('copy').textContent=t('copied')
  clearTimeout(copyTimer)
  copyTimer=setTimeout(()=>$('copy').textContent=t('copy'),1600)
}
for(const key of ['language','theme']) {
  $(key).value=prefs.state[key]
  $(key).onchange=()=>prefs.set(key,$(key).value)
}
for(const key of ['declared','resolved']) $(key).onclick=()=>{if(data && (key==='declared'||data.resolved)) setMode(key)}
for(const key of ['down','up']) $(key).onclick=()=>{if(graph) {side=key;showLinks()}}
$('deep').onchange=()=>{if(graph)showLinks()}
$('scope').onchange=filter
$('search').oninput=filter
$('search').onkeydown=e=>{if(e.key==='Enter') $('results').querySelector('button')?.click()}
$('first').onclick=()=>scrollTo(0,0)
$('last').onclick=()=>scrollTo(0,document.documentElement.scrollHeight)
window.addEventListener('site-language',translate)
window.addEventListener('scroll',limits,{passive:true})
new ResizeObserver(()=>{fit();limits()}).observe(document.body)
$('load').onchange=async e=>{
  try { start(JSON.parse(await e.target.files[0].text())) }
  catch { $('notice').hidden=false }
}
translate()
async function load() {
  if(location.protocol!=='file:') {
    const response=await fetch('./Dependencies/graph.json',{cache:'no-cache'})
    if(!response.ok) throw Error('Missing graph')
    return start(await response.json())
  }
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='./Dependencies/offline.js'
    script.onload=resolve
    script.onerror=reject
    document.head.append(script)
  })
  start(window.JobsGraph)
}
load().catch(()=>{$('notice').hidden=false})
