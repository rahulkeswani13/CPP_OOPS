/** Small uncompressed POSIX tar writer for the bundled text-only practice files. */
export interface PracticeFile {
  path: string;
  content: string;
}

export function createPracticeArchive(files: readonly PracticeFile[]): Uint8Array {
  const encoder = new TextEncoder();
  const entries = files.map((file) => ({ file, bytes: encoder.encode(file.content) }));
  const length = entries.reduce((n, entry) => n + 512 + Math.ceil(entry.bytes.length / 512) * 512, 1024);
  const archive = new Uint8Array(length);
  let offset = 0;
  for (const { file, bytes } of entries) {
    if (!/^[a-zA-Z0-9_./-]+$/.test(file.path) || file.path.startsWith('/') || file.path.split('/').includes('..') || file.path.length > 99) {
      throw new Error(`Unsupported practice archive path: ${file.path}`);
    }
    const header = archive.subarray(offset, offset + 512);
    const write = (at: number, value: string): void => { header.set(encoder.encode(value), at); };
    write(0, file.path);
    write(100, '0000644\0');
    write(108, '0000000\0');
    write(116, '0000000\0');
    write(124, `${bytes.length.toString(8).padStart(11, '0')}\0`);
    write(136, '00000000000\0');
    write(148, '        ');
    write(156, '0');
    write(257, 'ustar\0');
    write(263, '00');
    const checksum = header.reduce((sum, byte) => sum + byte, 0);
    write(148, `${checksum.toString(8).padStart(6, '0')}\0 `);
    archive.set(bytes, offset + 512);
    offset += 512 + Math.ceil(bytes.length / 512) * 512;
  }
  return archive;
}
