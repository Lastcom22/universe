import type formidable from 'formidable';
import type IncomingForm from 'formidable/Formidable';
import { type IncomingMessage } from 'http';

const parseForm = (form: IncomingForm, req: IncomingMessage): Promise<{ fields: formidable.Fields; files: formidable.Files }> => {
  return new Promise((resolve, reject) => {
    form.parse(req, function (err, fields, files) {
      if (err) {
        return reject(err instanceof Error ? err : new Error(String(err)));
      }
      resolve({ fields, files });
    });
  });
};

export default parseForm;
