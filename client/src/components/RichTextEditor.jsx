import React, { useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

const RichTextEditor = ({ input, setInput }) => {
  const handleChange = (content) => {
    setInput({ ...input, description: content });
  };
  return (
    <ReactQuill
      className="learnova-editor"
      theme="snow"
      placeholder="Describe what students will learn, who the course is for and any requirements..."
      value={input.description}
      onChange={handleChange}
    />
  );
};

export default RichTextEditor;
