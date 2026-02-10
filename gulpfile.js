const gulp = require("gulp");
const terser = require('gulp-terser'); // JS圧縮
const webp = require('gulp-webp');     // WebP変換
const notify = require("gulp-notify"); // エラー通知
const plumber = require("gulp-plumber"); // エラー時のタスク停止防止
const debug = require("gulp-debug"); // ログ表示
const dartSass = require("gulp-dart-sass");
const autoprefixer = require("gulp-autoprefixer"); // ベンダープレフィックス付与
const sourcemaps = require("gulp-sourcemaps"); // ソースマップ出力
const cached = require("gulp-cached"); // ファイルキャッシュ
const sassParent = require('gulp-sass-parent');  // 親子関係を解決

// JavaScriptのコンパイル&圧縮
function js() {
  return gulp.src('arkhe-child/src/js/**/*.js')
    .pipe(plumber({ errorHandler: notify.onError("JS Error: <%= error.message %>") }))
    .pipe(terser())
    .pipe(gulp.dest('arkhe-child/dist/js'));
}

// 画像をWebpに変換して出力
function imgWebp() {
  return gulp.src('arkhe-child/src/images/**/*.{jpg,jpeg,png}')
    .pipe(plumber({ errorHandler: notify.onError("Image Error: <%= error.message %>") }))
    .pipe(webp())
    .pipe(gulp.dest('arkhe-child/assets/images/webp'));
}

exports.js = js;
exports.imgWebp = imgWebp;
exports.default = gulp.parallel(js, imgWebp);

// JS用watchタスク追加
function watchJs() {
  return gulp.watch('arkhe-child/src/js/**/*.js', gulp.series(js));
}

const paths = {
  scss: {
    src: 'arkhe-child/src/scss/**/*.scss', // コンパイル対象
    parent: 'arkhe-child/src/scss', // 親ディレクトリ
    dest: 'arkhe-child/dist/css' // 出力先
  },
};

/**
 * scssタスクで実行する関数
 */
function scss() {
  return (
    gulp
      .src(paths.scss.src)
      .pipe(
        plumber({
          errorHandler: notify.onError("Error: <%= error.message %>"),
        })
      )

      // 処理中のファイル名が表示
      .pipe(
        require("through2").obj((file, enc, callback) => {
          console.log("file:", file.path);
          return callback(null, file);
        })
      )
      .pipe(cached("scss")) // ファイルをキャッシュ
      .pipe(sassParent({ dir: paths.scss.parent })) // ファイルキャッシュ時でも親子関係を解決する
      .pipe(sourcemaps.init())
      .pipe(
        dartSass({
          outputStyle: "compressed", // expanded
        })
      )
      .pipe(
        autoprefixer({
          cascade: true,
        })
      )
      .pipe(sourcemaps.write("./maps"))
      .pipe(gulp.dest(paths.scss.dest))
      .pipe(debug({ title: "scss dest:" }))
  );
}

/**
 * scssファイルをキャッシュする関数
 */
// function scssCache() {
//   return gulp
//     .src(paths.scss.src)
//     .pipe(cached("scss")) // ファイルをキャッシュさせる
//     .pipe(debug({ title: "scss cached:" }));
// }

/**
 * watchタスクで実行する関数
 */
function watchScss() {
  return gulp.watch(paths.scss.src, gulp.series(scss));
}

// 統合watchタスク
function watchAll() {
  watchScss();
  watchJs();
}

exports.scss = scss; // scssタスク
exports.watch = watchAll;
exports.default = gulp.series(gulp.parallel(scss, js, imgWebp), watchAll); // defaultタスク

