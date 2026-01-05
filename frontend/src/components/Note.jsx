import React, { useState } from "react";

function Note(props) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: props.title,
    content: props.content
  });

  function handleDelete() {
    props.onDelete(props.id);
  }

  function handleEdit() {
    setIsEditing(true);
  }

  function handleCancel() {
    setIsEditing(false);
    setEditData({
      title: props.title,
      content: props.content
    });
  }

  function handleSave() {
    if (editData.title.trim() && editData.content.trim()) {
      props.onEdit(props.id, editData);
      setIsEditing(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setEditData(prevData => ({
      ...prevData,
      [name]: value
    }));
  }

  return (
    <div className="note">
      {isEditing ? (
        <div className="edit-form">
          <input
            name="title"
            value={editData.title}
            onChange={handleChange}
            className="edit-title"
            placeholder="Title"
          />
          <textarea
            name="content"
            value={editData.content}
            onChange={handleChange}
            className="edit-content"
            placeholder="Take a note..."
            rows="3"
          />
          <div className="edit-buttons">
            <button className="save-button" onClick={handleSave}>
              Save
            </button>
            <button className="cancel-button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h1>{props.title}</h1>
          <p>{props.content}</p>
          <div className="note-buttons">
            <button className="edit-button" onClick={handleEdit}>
              Edit
            </button>
            <button className="delete-button" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Note;
