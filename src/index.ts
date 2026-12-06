import fs from 'fs';
import path from 'path';
import Plugin from 'broccoli-plugin';

type FileContent = string | NodeJS.ArrayBufferView;
type ContentSource =
  FileContent | Promise<FileContent> | (() => FileContent | Promise<FileContent>);

export type CreatorOptions = Exclude<fs.WriteFileOptions, string | null> & {
  annotation?: string;
};

export default function writeFile(
  filename: string,
  content: ContentSource,
  options?: CreatorOptions
): Creator {
  return new Creator(filename, content, options);
}

export class Creator extends Plugin {
  content: ContentSource;
  filename: string;
  fileOptions: CreatorOptions;
  private _built = false;

  constructor(
    filename: string,
    content: ContentSource,
    options: CreatorOptions = { encoding: 'utf8' }
  ) {
    super([], {
      annotation: options.annotation || new.target.name + filename,
      persistentOutput: true,
    });

    this.content = content;
    this.filename = filename;
    this.fileOptions = options;
  }

  async build(): Promise<void> {
    if (this._built) {
      return;
    }

    const outputFilePath = path.join(this.outputPath, this.filename);
    fs.mkdirSync(path.dirname(outputFilePath), { recursive: true });

    const content = typeof this.content === 'function' ? await this.content() : await this.content;
    fs.writeFileSync(outputFilePath, content, this.fileOptions);
    this._built = true;
  }
}

export { Creator as Class };
