<?php
/**
 * Astra Vita maintenance page.
 *
 * WordPress shows wp-content/maintenance.php while it updates itself, a plugin or a theme.
 * This file is the original; Appearance > Themes has a button that copies it there (inc/maintenance.php).
 * It runs before plugins, the theme and translations are loaded, so it needs no WordPress functions
 * and nothing else from the theme: the theme may be the very thing being updated.
 *
 * Opened directly in a browser it is a preview: ?look=space, paper, flowers, woven, amber, aero, terminal, matrix, linux, windows, minimal or access.
 *
 * Astra Vita maintenance drop-in, version 5
 */

$av_live = defined( 'ABSPATH' );   // false: opened directly, as a preview

if ( $av_live ) {
	header( ( isset( $_SERVER['SERVER_PROTOCOL'] ) && 'HTTP/1.0' === $_SERVER['SERVER_PROTOCOL'] ? 'HTTP/1.0' : 'HTTP/1.1' ) . ' 503 Service Unavailable', true, 503 );
	header( 'Retry-After: 120' );
}
header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0' );
header( 'X-LiteSpeed-Cache-Control: no-cache' );
header( 'X-Robots-Tag: noindex' );

// Scripts that ask for data get a short answer instead of a page
$av_uri    = isset( $_SERVER['REQUEST_URI'] ) ? (string) $_SERVER['REQUEST_URI'] : '';
$av_accept = isset( $_SERVER['HTTP_ACCEPT'] ) ? (string) $_SERVER['HTTP_ACCEPT'] : '';
if ( $av_live && ( false !== strpos( $av_uri, '/wp-json/' ) || false !== strpos( $av_uri, 'rest_route=' ) || 0 === strpos( $av_accept, 'application/json' ) ) ) {
	header( 'Content-Type: application/json; charset=utf-8' );
	echo '{"code":"maintenance","message":"Astra Vita is being updated. Try again in a few minutes.","data":{"status":503}}';
	return;
}
header( 'Content-Type: text/html; charset=utf-8' );

// The theme's fonts, when they are there; otherwise the visitor's own fonts are used
$av_fonts = '';
$av_dir   = basename( __DIR__ ) === 'wp-content' ? glob( __DIR__ . '/themes/*/assets/fonts/michroma-latin.woff2' ) : glob( __DIR__ . '/assets/fonts/michroma-latin.woff2' );
if ( $av_dir ) {
	$av_path = str_replace( '\\', '/', dirname( $av_dir[0] ) );
	$av_cut  = strpos( $av_path, '/wp-content/' );
	$av_root = isset( $_SERVER['DOCUMENT_ROOT'] ) ? rtrim( str_replace( '\\', '/', (string) $_SERVER['DOCUMENT_ROOT'] ), '/' ) : '';
	$av_url  = '' !== $av_root && 0 === strpos( $av_path, $av_root . '/' ) ? substr( $av_path, strlen( $av_root ) ) : ( false !== $av_cut ? substr( $av_path, $av_cut ) : '' );
	if ( '' !== $av_url ) {
		foreach ( array( 'Michroma' => 'michroma-latin', 'Manrope' => 'manrope-latin', 'Patrick Hand' => 'patrick-hand-latin' ) as $av_name => $av_file ) {
			$av_fonts .= '@font-face{font-family:"' . $av_name . '";src:url("' . htmlspecialchars( $av_url, ENT_QUOTES ) . '/' . $av_file . '.woff2") format("woff2");font-weight:200 800;font-display:swap}';
		}
	}
}
?>
<!DOCTYPE html>
<html lang="en" data-look="space"<?php echo $av_live ? '' : ' data-preview'; ?>>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Astra Vita is being updated</title>
<?php if ( $av_live ) : ?>
<noscript><meta http-equiv="refresh" content="60"></noscript>
<?php endif; ?>
<script>
// The look this visitor chose on the site
(function(d){try{var l=(/[?&]look=(\w+)/.exec(location.search)||[])[1]||localStorage.getItem('astravita-look');if(['space','paper','flowers','woven','amber','aero','terminal','matrix','linux','windows','minimal','access'].indexOf(l)>-1)d.dataset.look=l}catch(e){}})(document.documentElement);
</script>
<style>
<?php echo $av_fonts; // phpcs:ignore -- built above from fixed names and an escaped path ?>

:root{--bg:#060915;--text:#f3f1ff;--muted:#b4b9d6;--accent:#f0c06a;--on-accent:#1a1206;--line:rgba(240,192,106,.4);--display:"Michroma","Segoe UI",system-ui,sans-serif;--body:"Manrope","Segoe UI",system-ui,sans-serif;color-scheme:dark}
[data-look=paper]{--bg:#fbfaf3;--text:#22305f;--muted:#4c5887;--accent:#ffe98a;--on-accent:#22305f;--line:#2b3a78;--display:"Patrick Hand","Comic Sans MS",cursive;--body:"Patrick Hand","Comic Sans MS",cursive;color-scheme:light}
[data-look=flowers]{--bg:#eaf5ea;--text:#17382a;--muted:#42604f;--accent:#c8202b;--on-accent:#fff;--line:rgba(23,56,42,.45);color-scheme:light}
[data-look=woven]{--bg:#e4dfd3;--text:#2c211d;--muted:#5b4c44;--accent:#9c1427;--on-accent:#fff;--line:#9c1427;color-scheme:light}
[data-look=amber]{--bg:#f7e6c4;--text:#3a1c08;--muted:#5c3718;--accent:#f2a127;--on-accent:#341703;--line:#b3650a;color-scheme:light}
[data-look=aero]{--bg:#e2f6fd;--text:#0a2c45;--muted:#23465c;--accent:#a4e045;--on-accent:#10320a;--line:#0a5796;--display:"Frutiger","Segoe UI","Myriad Pro","Manrope",system-ui,sans-serif;--body:"Frutiger","Segoe UI","Myriad Pro","Manrope",system-ui,sans-serif;color-scheme:light}
[data-look=minimal]{--bg:#fff;--text:#111;--muted:#555;--accent:#111;--on-accent:#fff;--line:#111;--display:"Manrope",system-ui,sans-serif;color-scheme:light}
[data-look=access]{--bg:#fff;--text:#111;--muted:#2e2e2e;--accent:#0b3a94;--on-accent:#fff;--line:#2b2b2b;--display:system-ui,"Segoe UI",Arial,sans-serif;--body:system-ui,"Segoe UI",Arial,sans-serif;color-scheme:light}
[data-look=terminal]{--bg:#0f0c07;--text:#ffcb6b;--muted:#d0a050;--accent:#ffb000;--on-accent:#150f02;--line:#a87c2c;--mono:1}
[data-look=matrix]{--bg:#000603;--text:#b9ffce;--muted:#7fdc9d;--accent:#3dff7c;--on-accent:#001a0a;--line:#1fa354}
:is([data-look=terminal],[data-look=matrix]){--display:"JetBrains Mono","Cascadia Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace;--body:var(--display)}
[data-look=linux]{--bg:#2b0a22;--text:#fbf9fa;--muted:#dccfd8;--accent:#c2410c;--on-accent:#fff;--line:#ff7a45;--display:"Ubuntu","Cantarell","Manrope",system-ui,sans-serif;--body:var(--display)}
[data-look=windows]{--bg:#008080;--text:#fff;--muted:#f1ffff;--accent:#c0c0c0;--on-accent:#000;--line:#fff;--display:"MS Sans Serif",Tahoma,"DejaVu Sans",Verdana,sans-serif;--body:var(--display);color-scheme:light}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:var(--bg);color:var(--text);font:400 1.0625rem/1.6 var(--body);overflow-x:hidden}
[data-look=space] body{background:radial-gradient(60rem 40rem at 12% 8%,rgba(92,60,190,.34),transparent 70%),radial-gradient(60rem 42rem at 92% 88%,rgba(20,96,190,.4),transparent 70%),var(--bg)}
[data-look=paper] body{font-size:1.3rem;line-height:1.5;background:linear-gradient(90deg,transparent 58px,rgba(201,48,60,.42) 58px 60px,transparent 60px),repeating-linear-gradient(180deg,transparent 0 35px,rgba(43,58,120,.16) 35px 36px),var(--bg)}
[data-look=flowers] body{background:linear-gradient(180deg,#d8edf8,#eaf5ea 70%,#cfe5c6)}
[data-look=woven] body{background:repeating-linear-gradient(0deg,rgba(74,58,44,.1) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.34) 0 1px,transparent 1px 3px),var(--bg)}
[data-look=amber] body{background:linear-gradient(180deg,#f5ac68,#fbc883 45%,#ffe9b6)}
[data-look=aero] body{background:radial-gradient(90vw 34rem at 50% calc(100% + 26rem),#9fdc45 0 98%,rgba(255,255,255,.9) 98.500%,transparent 100%) no-repeat,radial-gradient(circle at 86% 10%,#fff 0 24px,rgba(255,255,255,.55) 70px,transparent 380px),linear-gradient(180deg,#7ccaf4,#d3f1fc 55%,#eefbff);background-attachment:fixed}
.sky{position:fixed;inset:0;width:100%;height:100%;fill:#fff;z-index:-1}
main{width:min(1080px,100%);padding:32px 24px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);align-items:center}
.dial{width:100%;max-width:min(500px,calc(100vh - 64px));justify-self:center;display:block;overflow:visible}
.turn{transition:transform 1.6s cubic-bezier(.3,.7,.2,1)}
.rest{opacity:.16}
/* the dipper is reused five times: only variables reach inside reused shapes */
:root{--rod:#f59c34;--rod-w:9;--dots:inline;--folded:none;--daisies:none}
[data-look=paper]{--rod:#2b3a78;--rod-w:4;--dots:none;--folded:inline}
[data-look=flowers]{--rod:#fff;--rod-w:6;--dots:none;--daisies:inline}
[data-look=woven]{--rod:#26407a;--rod-w:7;--rod-d:15 11;--dot:#9c1427}
[data-look=amber]{--rod:#ffe6a3;--rod-w:7}
.rod{fill:none;stroke:var(--rod);stroke-width:var(--rod-w);stroke-dasharray:var(--rod-d,none);stroke-linecap:round}
.dots{fill:var(--dot,#fffaf0);display:var(--dots)}
.folded{display:var(--folded)}
.daisies{display:var(--daisies)}
.sun .fill{fill:#d3202f}.sun .edge{fill:none;stroke:#f0c06a;stroke-width:9;stroke-linecap:round}
.ring{fill:none;stroke:rgba(255,255,255,.14);stroke-width:2}
.poppy{display:none}
[data-look=flowers] .poppy{display:inline}
html:not([data-look=space]) .sky{display:none}
.amber,.aero{display:none}
[data-look=minimal],[data-look=access]{--rod:#111;--rod-w:3;--dot:#111}
:is([data-look=minimal],[data-look=access]) .sun .edge{stroke:none}
:is([data-look=minimal],[data-look=access]) .ring{stroke:none}
[data-look=minimal] button{border-radius:0}
[data-look=access] body{font-size:1.25rem}[data-look=access] h1{font-weight:700}[data-look=access] button{border-radius:8px}[data-look=access] .turn{transition:none}
[data-look=terminal]{--rod:#ffb000;--rod-w:4;--dot:#ffcb6b}[data-look=matrix]{--rod:#1fbf5a;--rod-w:4;--dot:#d9ffe5}[data-look=windows]{--rod:#fff;--rod-w:6}
:is([data-look=terminal],[data-look=matrix]) .sun .fill{fill:var(--accent)}:is([data-look=terminal],[data-look=matrix]) .sun .edge,:is([data-look=terminal],[data-look=matrix],[data-look=windows]) .ring{stroke:none}
:is([data-look=terminal],[data-look=matrix],[data-look=windows]) button{border-radius:0}[data-look=linux] button{border-radius:9px}
[data-look=terminal] h1::before{content:"$ ";color:#a6e06a}
[data-look=linux] body{background:radial-gradient(70vw 60vh at 104% 106%,#b8401a,transparent 70%),radial-gradient(80vw 70vh at 60% 110%,#7a1f58,transparent 72%),var(--bg);background-attachment:fixed}
[data-look=windows] button{box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #fff,inset -2px -2px #808080,inset 2px 2px #dfdfdf,0 0 0 1.5px #000}
[data-look=aero] .aero{display:inline}
[data-look=aero]{--rod:#fff;--rod-w:8}
[data-look=aero] .ring{stroke:none}
[data-look=aero] .rest{opacity:.34}
[data-look=aero] button{background:linear-gradient(180deg,#e4fcae,#b9ec62 49%,#8fd52c 50%,#b4f04e);box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px #4f8a12}
[data-look=amber] .amber{display:inline}
[data-look=woven] .ring{stroke:rgba(156,20,39,.6);stroke-width:3;stroke-dasharray:12 9}
[data-look=woven] .sun .edge{stroke:#5e0a16}
[data-look=amber] .ring{stroke:none}
[data-look=amber] .rest{opacity:.3}
[data-look=woven] button{border-radius:3px;outline:1.5px dashed rgba(255,255,255,.85);outline-offset:-6px}
[data-look=woven] button:focus-visible{outline:3px solid var(--text);outline-offset:3px}
[data-look=amber] button{border-radius:26px 22px 28px 20px/22px 26px 20px 28px;background:linear-gradient(180deg,#ffd36e,#f2a127 45%,#e08a14 72%,#ffc455);box-shadow:inset 0 0 0 1px #b3650a}
[data-look=space] .turn{filter:drop-shadow(0 0 7px rgba(255,179,71,.8))}
[data-look=paper] .rest{opacity:.25}
[data-look=paper] .sun .fill{fill:rgba(201,48,60,.24)}[data-look=paper] .sun .edge{stroke:#c9303c;stroke-width:5}
[data-look=paper] .ring{stroke:rgba(43,58,120,.45);stroke-dasharray:9 11}
[data-look=flowers] .rest{opacity:.3}
[data-look=flowers] .ring{stroke:none}
h1{margin:0 0 .6em;font:400 clamp(1.6rem,3.3vw,2.5rem)/1.3 var(--display);text-wrap:balance}
[data-look=paper] h1{font-size:clamp(2.3rem,5vw,3.5rem);line-height:1.1}
p{margin:0 0 1em;max-width:44ch}
.state{color:var(--muted);min-height:1.6em}
button{font:700 1rem/1 var(--body);color:var(--on-accent);background:var(--accent);border:0;border-radius:99px;padding:1em 1.6em;min-height:48px;cursor:pointer}
button:active{transform:scale(.97)}
button[disabled]{opacity:.65;cursor:default}
:focus-visible{outline:3px solid var(--text);outline-offset:3px}
[data-look=paper] button{font-size:1.3rem;font-weight:400;border:2px solid var(--line);border-radius:3px;transform:rotate(-1.4deg)}
[data-look=flowers] button{border-radius:22px 6px 22px 6px}
.write{margin:1.8em 0 0;color:var(--muted)}
a{color:inherit;text-underline-offset:.2em}
a:hover{color:var(--text)}
@media (max-width:760px){
	main{grid-template-columns:minmax(0,1fr);gap:20px;padding:28px 24px 36px}
	.dial{width:min(76vw,44vh)}
	[data-look=paper] main{padding-left:76px}
}
@media (prefers-reduced-motion:reduce){.turn{transition:none}}
</style>
</head>
<body>
<svg class="sky" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g><circle cx="663" cy="970" r="0.9" opacity="0.51"/><circle cx="98" cy="74" r="2.1" opacity="0.31"/><circle cx="1193" cy="59" r="2.1" opacity="0.39"/><circle cx="176" cy="444" r="1.5" opacity="0.30"/><circle cx="185" cy="564" r="1.5" opacity="0.29"/><circle cx="1158" cy="126" r="0.9" opacity="0.66"/><circle cx="1193" cy="970" r="0.7" opacity="0.63"/><circle cx="812" cy="50" r="0.9" opacity="0.28"/><circle cx="272" cy="296" r="1.5" opacity="0.34"/><circle cx="241" cy="584" r="1.1" opacity="0.61"/><circle cx="1396" cy="185" r="0.7" opacity="0.63"/><circle cx="1308" cy="192" r="1.1" opacity="0.31"/><circle cx="1458" cy="64" r="2.1" opacity="0.29"/><circle cx="421" cy="508" r="2.1" opacity="0.53"/><circle cx="643" cy="476" r="2.1" opacity="0.85"/><circle cx="740" cy="306" r="0.9" opacity="0.77"/><circle cx="1431" cy="798" r="0.9" opacity="0.30"/><circle cx="614" cy="537" r="1.5" opacity="0.82"/><circle cx="1493" cy="459" r="1.1" opacity="0.65"/><circle cx="149" cy="120" r="2.1" opacity="0.52"/><circle cx="1550" cy="350" r="0.9" opacity="0.86"/><circle cx="863" cy="40" r="0.7" opacity="0.75"/><circle cx="1173" cy="808" r="1.1" opacity="0.47"/><circle cx="717" cy="608" r="1.5" opacity="0.63"/><circle cx="934" cy="70" r="0.7" opacity="0.86"/><circle cx="970" cy="713" r="0.7" opacity="0.29"/><circle cx="1436" cy="317" r="2.1" opacity="0.90"/><circle cx="912" cy="291" r="1.5" opacity="0.83"/><circle cx="710" cy="23" r="1.5" opacity="0.48"/><circle cx="1251" cy="119" r="1.5" opacity="0.29"/><circle cx="1573" cy="294" r="0.9" opacity="0.73"/><circle cx="814" cy="400" r="1.5" opacity="0.30"/><circle cx="919" cy="411" r="2.1" opacity="0.43"/><circle cx="280" cy="838" r="1.5" opacity="0.81"/><circle cx="570" cy="723" r="1.5" opacity="0.89"/><circle cx="1398" cy="905" r="1.5" opacity="0.87"/><circle cx="309" cy="84" r="0.9" opacity="0.35"/><circle cx="1348" cy="238" r="0.7" opacity="0.57"/><circle cx="1206" cy="186" r="1.1" opacity="0.43"/><circle cx="298" cy="429" r="2.1" opacity="0.49"/><circle cx="1159" cy="326" r="0.9" opacity="0.70"/><circle cx="1055" cy="973" r="2.1" opacity="0.68"/><circle cx="1515" cy="55" r="1.5" opacity="0.83"/><circle cx="1597" cy="974" r="2.1" opacity="0.51"/><circle cx="817" cy="403" r="0.7" opacity="0.56"/><circle cx="820" cy="63" r="0.9" opacity="0.29"/><circle cx="427" cy="451" r="0.9" opacity="0.32"/><circle cx="1230" cy="53" r="0.7" opacity="0.25"/><circle cx="309" cy="549" r="0.7" opacity="0.87"/><circle cx="1256" cy="26" r="0.7" opacity="0.82"/><circle cx="1257" cy="385" r="0.9" opacity="0.66"/><circle cx="711" cy="616" r="1.1" opacity="0.56"/><circle cx="236" cy="869" r="1.5" opacity="0.90"/><circle cx="954" cy="491" r="1.5" opacity="0.45"/><circle cx="295" cy="104" r="1.1" opacity="0.73"/><circle cx="980" cy="848" r="0.9" opacity="0.59"/><circle cx="420" cy="973" r="2.1" opacity="0.49"/><circle cx="1413" cy="556" r="0.7" opacity="0.74"/><circle cx="610" cy="658" r="0.7" opacity="0.70"/><circle cx="534" cy="530" r="1.1" opacity="0.84"/><circle cx="728" cy="790" r="0.9" opacity="0.60"/><circle cx="1595" cy="514" r="1.1" opacity="0.66"/><circle cx="1255" cy="830" r="0.9" opacity="0.77"/><circle cx="820" cy="757" r="0.9" opacity="0.38"/><circle cx="1009" cy="364" r="0.7" opacity="0.89"/><circle cx="572" cy="483" r="1.1" opacity="0.38"/><circle cx="1239" cy="979" r="1.1" opacity="0.54"/><circle cx="1480" cy="357" r="1.1" opacity="0.30"/><circle cx="209" cy="232" r="1.5" opacity="0.38"/><circle cx="418" cy="494" r="2.1" opacity="0.89"/><circle cx="1249" cy="860" r="0.7" opacity="0.56"/><circle cx="1337" cy="352" r="0.7" opacity="0.79"/><circle cx="245" cy="931" r="1.5" opacity="0.76"/><circle cx="1536" cy="204" r="1.5" opacity="0.83"/><circle cx="888" cy="808" r="1.1" opacity="0.31"/><circle cx="1478" cy="405" r="1.5" opacity="0.51"/><circle cx="173" cy="742" r="0.9" opacity="0.36"/><circle cx="260" cy="28" r="0.9" opacity="0.63"/><circle cx="953" cy="825" r="0.9" opacity="0.65"/><circle cx="1220" cy="485" r="1.1" opacity="0.35"/><circle cx="1122" cy="134" r="0.7" opacity="0.26"/><circle cx="1487" cy="665" r="0.7" opacity="0.59"/><circle cx="285" cy="444" r="0.9" opacity="0.79"/><circle cx="432" cy="28" r="1.1" opacity="0.39"/><circle cx="1026" cy="246" r="2.1" opacity="0.46"/><circle cx="1114" cy="429" r="0.9" opacity="0.29"/><circle cx="1515" cy="362" r="1.5" opacity="0.68"/><circle cx="1058" cy="430" r="2.1" opacity="0.33"/><circle cx="310" cy="536" r="2.1" opacity="0.26"/><circle cx="901" cy="795" r="0.9" opacity="0.65"/><circle cx="1589" cy="818" r="0.9" opacity="0.36"/><circle cx="969" cy="633" r="0.7" opacity="0.61"/><circle cx="667" cy="698" r="2.1" opacity="0.59"/><circle cx="988" cy="803" r="0.7" opacity="0.82"/><circle cx="116" cy="254" r="0.9" opacity="0.43"/><circle cx="1581" cy="100" r="2.1" opacity="0.54"/><circle cx="57" cy="778" r="0.7" opacity="0.54"/><circle cx="1254" cy="996" r="2.1" opacity="0.64"/><circle cx="408" cy="709" r="1.1" opacity="0.54"/><circle cx="1092" cy="826" r="1.5" opacity="0.58"/><circle cx="507" cy="715" r="2.1" opacity="0.82"/><circle cx="531" cy="944" r="2.1" opacity="0.83"/><circle cx="414" cy="860" r="1.5" opacity="0.34"/><circle cx="249" cy="401" r="1.5" opacity="0.46"/><circle cx="1374" cy="246" r="1.5" opacity="0.30"/><circle cx="1371" cy="310" r="0.7" opacity="0.83"/><circle cx="316" cy="962" r="1.1" opacity="0.34"/><circle cx="281" cy="990" r="1.5" opacity="0.39"/><circle cx="192" cy="407" r="1.5" opacity="0.36"/><circle cx="1367" cy="852" r="0.9" opacity="0.35"/><circle cx="883" cy="527" r="1.5" opacity="0.47"/><circle cx="400" cy="365" r="1.1" opacity="0.31"/><circle cx="749" cy="19" r="1.1" opacity="0.61"/><circle cx="902" cy="720" r="0.7" opacity="0.50"/><circle cx="1059" cy="638" r="1.1" opacity="0.58"/><circle cx="131" cy="115" r="0.9" opacity="0.88"/><circle cx="214" cy="86" r="1.1" opacity="0.43"/><circle cx="1595" cy="185" r="1.1" opacity="0.74"/><circle cx="864" cy="869" r="1.1" opacity="0.51"/><circle cx="1098" cy="941" r="2.1" opacity="0.62"/><circle cx="1434" cy="334" r="0.7" opacity="0.43"/><circle cx="1409" cy="187" r="1.5" opacity="0.83"/><circle cx="550" cy="960" r="0.7" opacity="0.66"/><circle cx="533" cy="85" r="2.1" opacity="0.81"/><circle cx="136" cy="270" r="0.7" opacity="0.54"/><circle cx="694" cy="566" r="1.5" opacity="0.85"/><circle cx="548" cy="636" r="0.9" opacity="0.28"/><circle cx="1453" cy="244" r="0.7" opacity="0.88"/><circle cx="536" cy="51" r="0.9" opacity="0.38"/><circle cx="638" cy="643" r="1.1" opacity="0.60"/><circle cx="421" cy="296" r="1.5" opacity="0.58"/><circle cx="364" cy="277" r="1.1" opacity="0.77"/><circle cx="512" cy="37" r="0.7" opacity="0.26"/><circle cx="1035" cy="564" r="0.9" opacity="0.58"/><circle cx="503" cy="957" r="1.5" opacity="0.32"/><circle cx="1331" cy="442" r="1.5" opacity="0.60"/><circle cx="805" cy="993" r="2.1" opacity="0.45"/><circle cx="440" cy="235" r="1.1" opacity="0.38"/><circle cx="1447" cy="746" r="0.9" opacity="0.51"/><circle cx="711" cy="55" r="0.9" opacity="0.26"/><circle cx="1280" cy="758" r="1.1" opacity="0.53"/><circle cx="113" cy="86" r="1.5" opacity="0.82"/><circle cx="1373" cy="994" r="1.1" opacity="0.64"/><circle cx="1418" cy="300" r="0.7" opacity="0.55"/><circle cx="322" cy="275" r="1.5" opacity="0.25"/><circle cx="745" cy="984" r="1.1" opacity="0.88"/><circle cx="1120" cy="331" r="0.9" opacity="0.27"/><circle cx="633" cy="223" r="1.1" opacity="0.37"/><circle cx="686" cy="390" r="0.7" opacity="0.56"/><circle cx="1029" cy="671" r="0.9" opacity="0.41"/></g></svg>
<main>
	<svg class="dial" viewBox="-350 -350 700 700" aria-hidden="true">
		<defs>
			<g id="fs"><path d="M0 -21L5.6 -7L20 -6.5L8.600 3L12.400 17L0 9L-12.400 17L-8.600 3L-20 -6.500L-5.600 -7Z" fill="#f3c33c" stroke="#8a5a10" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 0L0 -21M0 0L20 -6.5M0 0L12.4 17M0 0L-12.4 17M0 0L-20 -6.5" stroke="#8a5a10" stroke-width="1"/></g>
			<g id="ds"><g fill="#fff" stroke="#b9c9b9" stroke-width="1"><path transform="rotate(0)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(40)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(80)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(120)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(160)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(200)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(240)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(280)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/><path transform="rotate(320)" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/></g><circle r="10" fill="#f2b632"/></g>
			<g id="dipper"><path class="rod" d="M-202 -305L-180 -243M-180 -243L-202 -180M-202 -180L-208 -115M-208 -115L-172 5M-172 5L-240 5M-240 5L-260 -87M-260 -87L-208 -115"/><g class="dots"><circle cx="-240" cy="5" r="10.1"/><circle cx="-172" cy="5" r="12.8"/><circle cx="-260" cy="-87" r="10.1"/><circle cx="-208" cy="-115" r="6.8"/><circle cx="-202" cy="-180" r="12.8"/><circle cx="-180" cy="-243" r="11.5"/><circle cx="-202" cy="-305" r="12.4"/></g><g class="folded"><use href="#fs" transform="translate(-240 5) rotate(-5) scale(0.88)"/><use href="#fs" transform="translate(-172 5) rotate(21) scale(1.12)"/><use href="#fs" transform="translate(-260 -87) rotate(5) scale(0.88)"/><use href="#fs" transform="translate(-208 -115) rotate(19) scale(0.59)"/><use href="#fs" transform="translate(-202 -180) rotate(11) scale(1.12)"/><use href="#fs" transform="translate(-180 -243) rotate(15) scale(1.00)"/><use href="#fs" transform="translate(-202 -305) rotate(11) scale(1.08)"/></g><g class="daisies"><use href="#ds" transform="translate(-240 5) scale(0.58)"/><use href="#ds" transform="translate(-172 5) scale(0.73)"/><use href="#ds" transform="translate(-260 -87) scale(0.58)"/><use href="#ds" transform="translate(-208 -115) scale(0.38)"/><use href="#ds" transform="translate(-202 -180) scale(0.73)"/><use href="#ds" transform="translate(-180 -243) scale(0.65)"/><use href="#ds" transform="translate(-202 -305) scale(0.71)"/></g></g>
			<radialGradient id="am" cx=".44" cy=".4" r=".68"><stop offset="0" stop-color="#f8b43a"/><stop offset=".42" stop-color="#dd8110"/><stop offset=".78" stop-color="#a94e05"/><stop offset=".94" stop-color="#c9690b"/><stop offset="1" stop-color="#ffc557"/></radialGradient>
			<radialGradient id="orb" cx=".5" cy=".98" r="1"><stop offset="0" stop-color="#c9ff6b"/><stop offset=".2" stop-color="#4fd3a0"/><stop offset=".45" stop-color="#1c9ede"/><stop offset=".8" stop-color="#0b5fae"/><stop offset="1" stop-color="#083f80"/></radialGradient>
			<path id="petal" d="M0 0C-70 -110 -340 -170 -340 -345C-340 -440 -262 -500 -186 -484C-146 -530 -58 -532 -14 -500C34 -534 112 -526 150 -486C240 -502 340 -440 340 -345C340 -170 70 -110 0 0Z"/>
		</defs>
		<g class="poppy" transform="scale(.7)" stroke="#8f1019" stroke-width="3"><use href="#petal" fill="#cf2029"/><use href="#petal" fill="#cf2029" transform="rotate(180)"/><use href="#petal" fill="#e0313a" transform="rotate(270)"/><use href="#petal" fill="#e0313a" transform="rotate(90)"/><circle r="170" fill="#2a0a12" stroke="none"/></g>
		<g class="amber" transform="scale(.55 .66)"><path d="M-640 -30C-668 -262 -470 -452 -214 -498C40 -546 334 -512 508 -366C672 -230 700 6 612 214C520 430 268 520 10 516C-250 520 -474 474 -572 296C-620 210 -630 90 -640 -30Z" fill="url(#am)" stroke="#8c4004" stroke-width="5"/><path d="M-560 -120C-540 -300 -380 -424 -150 -452C-300 -380 -440 -290 -560 -120Z" fill="#fff3c4" opacity=".75"/></g>
		<g class="aero" transform="scale(1.09)"><circle r="338" fill="url(#orb)" stroke="#fff" stroke-width="6"/><path d="M-270 -130C-240 -250 -120 -320 0 -320C120 -320 240 -250 270 -130C170 -176 80 -160 0 -142C-80 -124 -180 -90 -270 -130Z" fill="#fff" opacity=".42"/></g>
		<circle class="ring" r="318"/>
		<g class="dip rest"><use href="#dipper"/><use href="#dipper" transform="rotate(90)"/><use href="#dipper" transform="rotate(180)"/><use href="#dipper" transform="rotate(270)"/></g>
		<g class="dip turn" id="turn"><use href="#dipper"/></g>
		<g class="sun" transform="scale(.52)"><path class="fill" d="M-66 -196L0 -131L66 -196L66 -66L-66 -66ZM196 -66L131 0L196 66L66 66L66 -66ZM66 196L0 131L-66 196L-66 66L66 66ZM-196 66L-131 0L-196 -66L-66 -66L-66 66ZM-66 -66H66V66H-66Z"/><path class="edge" d="M-66 -196L-66 -66M66 -196L66 -66M-66 -196L66 -66M66 -196L-66 -66M-66 -66L66 -66M196 -66L66 -66M196 66L66 66M196 -66L66 66M196 66L66 -66M66 -66L66 66M66 196L66 66M-66 196L-66 66M66 196L-66 66M-66 196L66 66M66 66L-66 66M-196 66L-66 66M-196 -66L-66 -66M-196 66L-66 -66M-196 -66L-66 66M-66 66L-66 -66"/></g>
	</svg>
	<div>
		<h1>Astra Vita is being updated</h1>
		<p>This usually takes a few minutes. Keep this page open and it will take you back as soon as the site is ready.</p>
		<p class="state" id="state" role="status"></p>
		<button type="button" id="check" hidden>Check now</button>
		<p class="write">Need us now? <a href="mailto:info@astravita.pro">info@astravita.pro</a></p>
	</div>
</main>
<script>
// Ask every 20 seconds whether the site is back. The dipper moves on one season with every look.
(function(){
	var turn=document.getElementById('turn'),state=document.getElementById('state'),button=document.getElementById('check');
	var preview=document.documentElement.hasAttribute('data-preview'),angle=0,left=20,busy=false;
	button.hidden=false;
	function say(){state.textContent=left>0?'Next check in '+left+(left===1?' second':' seconds'):''}
	function check(){
		if(busy)return;
		busy=true;button.disabled=true;state.textContent='Checking…';
		angle-=90;turn.style.transform='rotate('+angle+'deg)';
		var wait=new Promise(function(r){setTimeout(r,900)});
		var ask=preview?Promise.resolve(false):fetch(location.href,{method:'HEAD',cache:'no-store',credentials:'same-origin'}).then(function(r){return r.status<500},function(){return false});
		Promise.all([ask,wait]).then(function(a){
			if(a[0]){state.textContent='The site is back. Opening it…';location.replace(location.href.split('#')[0]);return}
			busy=false;button.disabled=false;left=20;say();
		});
	}
	button.addEventListener('click',check);
	setInterval(function(){if(busy||document.hidden)return;left--;if(left<=0)check();else say()},1000);
	document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
	say();
})();
</script>
</body>
</html>
