import fs from 'fs';
import * as chai from 'chai';
import broccoli from 'broccoli';

import writeFile, { Class as Creator } from '../dist/index.js';

const expect = chai.expect;

let builder;

chai.Assertion.addMethod('sameStatAs', function (otherStat) {
  this.assert(
    this._obj.mode === otherStat.mode,
    'expected mode ' + this._obj.mode + ' to be same as ' + otherStat.mode,
    'expected mode ' + this._obj.mode + ' to not the same as ' + otherStat.mode
  );

  this.assert(
    this._obj.size === otherStat.size,
    'expected size ' + this._obj.size + ' to be same as ' + otherStat.size,
    'expected size ' + this._obj.size + ' to not the same as ' + otherStat.size
  );

  this.assert(
    this._obj.mtime.getTime() === otherStat.mtime.getTime(),
    'expected mtime ' + this._obj.mtime.getTime() + ' to be same as ' + otherStat.mtime.getTime(),
    'expected mtime ' +
      this._obj.mtime.getTime() +
      ' to not the same as ' +
      otherStat.mtime.getTime()
  );
});

describe('broccoli-file-creator', function () {
  afterEach(function () {
    if (builder) {
      return builder.cleanup();
    }
  });

  function read(path) {
    return fs.readFileSync(path, 'utf8');
  }

  // Broccoli before 3 returns the output directory from build(), newer versions expose it on the builder.
  async function build(tree) {
    builder = new broccoli.Builder(tree);
    const result = await builder.build();
    return result ? result.directory : builder.outputPath;
  }

  const content = 'ZOMG, ZOMG, HOLY MOLY!!!';

  it('creates the file specified', async function () {
    const directory = await build(writeFile('/something.js', content));

    expect(read(directory + '/something.js')).to.eql(content);
  });

  it('creates the file specified in a non-existent directory', async function () {
    const directory = await build(writeFile('/somewhere/something.js', content));

    expect(read(directory + '/somewhere/something.js')).to.eql(content);
  });

  it('if the content is a function, that functions return value or fulfillment value is used', async function () {
    const directory = await build(writeFile('the-file.txt', () => Promise.resolve(content)));

    expect(read(directory + '/the-file.txt')).to.eql(content);
  });

  it('uses the class name and filename as the default annotation', function () {
    expect(String(writeFile('/something.js', content))).to.equal('[Creator: Creator/something.js]');
  });

  it('uses the annotation option when provided', function () {
    const tree = writeFile('/something.js', content, { annotation: 'my annotation' });

    expect(String(tree)).to.equal('[Creator: my annotation]');
  });

  it('writes binary content', async function () {
    const binaryContent = Buffer.from([0, 1, 2, 255]);
    const directory = await build(writeFile('/binary.bin', binaryContent, {}));

    expect(fs.readFileSync(directory + '/binary.bin')).to.eql(binaryContent);
  });

  it('exposes the plugin class', function () {
    expect(writeFile('/something.js', content)).to.be.an.instanceof(Creator);
  });

  it('correctly caches', async function () {
    builder = new broccoli.Builder(writeFile('/something.js', content));

    const firstResult = await builder.build();
    const directory = firstResult ? firstResult.directory : builder.outputPath;
    const stat = fs.lstatSync(directory + '/something.js');

    await builder.build();

    expect(fs.lstatSync(directory + '/something.js')).to.be.sameStatAs(stat);
  });
});
