import path from "path";
import DataURIParser from "datauri/parser.js";

const getBuffer = async (file: any) => {
    const parser = new DataURIParser();
    const extName = path.extname(file.originalname).toString();
    const dataURI = parser.format(extName, file.buffer);
    return dataURI.content;
}

export default getBuffer;