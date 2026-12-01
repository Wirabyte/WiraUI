// The libraries wu-pdf-viewer works with, each loaded when a viewer first needs it. Plain JavaScript on purpose:
// the typings of pdf.js 6 and w-pdfmaker (through @types/node) cannot be read by the TypeScript 4.9 of Angular 15,
// and TypeScript never looks inside this file (pdf-libraries.d.ts says what it exports). tools/setup-playgrounds.mjs copies both files
// next to the NgModule playgrounds' app component.
export const pdfjs = () => import('pdfjs-dist');
export const pdfmake = () => import('@wirabyte/w-pdfmaker');
export const pdfLib = () => import('@cantoo/pdf-lib');
