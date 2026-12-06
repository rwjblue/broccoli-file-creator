# Broccoli's File Creator

[![CI](https://github.com/rwjblue/broccoli-file-creator/actions/workflows/ci.yml/badge.svg)](https://github.com/rwjblue/broccoli-file-creator/actions/workflows/ci.yml)

## Usage

Create a file named `app/main.js` with "some content goes here":

```javascript
import writeFile from 'broccoli-file-creator';

let tree = writeFile('/app/main.js', 'some content goes here');
```

This package is ESM only and needs Node 14.14 or newer.

## Documentation

### `writeFile(filename, content, fileOptions)`

---

`filename` *{String}*

The path of the file to create.

---

`content` *{String|Function|Promise}*

The contents to write into the file.

```js
writeFile('filename.txt', 'the-content');
writeFile('filename.txt', Promise.resolve('the-content'));
writeFile('filename.txt', () => 'the-content');
writeFile('filename.txt', () => Promise.resolve('the-content'));
```

*note: If a function is provided, it will only be invoked once, on first build*

## ZOMG!!! TESTS?!?!!?

I know, right?

Running the tests:

```sh
pnpm install
pnpm test
```

## License

This project is distributed under the MIT license.
