import { useState, useEffect } from "react";
import api from "../api";

const KnowledgeManager = () => {
  const [activeTab, setActiveTab] = useState("import");

  // --- States ---
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importType, setImportType] = useState("excel");
  const [topic, setTopic] = useState("General");
  const [location, setLocation] = useState("General");
  const [docName, setDocName] = useState("");
  const [source, setSource] = useState("Web Admin");

  const [documents, setDocuments] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);

  const fetchDocuments = async () => {
    try {
      setIsFetching(true);
      const response = await api.get("/admin/knowledge");
      const dataToSet = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setDocuments(dataToSet);
    } catch (error) {
      console.error("Lỗi tải danh sách:", error);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (activeTab === "manage") fetchDocuments();
  }, [activeTab]);

  const handleUpload = async () => {
    if (!file) return alert("Vui lòng chọn file!");
    const formData = new FormData();
    const fileId = `${importType}_${Date.now()}`;
    formData.append("file", file);
    formData.append("file_id", fileId);

    try {
      setLoading(true);
      let endpoint =
        importType === "excel"
          ? "/admin/knowledge/import-excel"
          : "/admin/knowledge/import-file";

      if (importType !== "excel") {
        formData.append("topic", topic);
        formData.append("location", location);
        formData.append("name", docName || file.name);
        formData.append("source", source);
      }

      await api.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Upload thành công!");
      setFile(null);
      setDocName("");
      document.getElementById("fileInput").value = "";
    } catch (error) {
      alert("Lỗi: " + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa tài liệu này?")) return;
    try {
      await api.delete(`/admin/knowledge/${id}`);
      alert("Đã xóa thành công!");
      fetchDocuments();
    } catch (error) {
      alert("Lỗi xóa: " + (error.response?.data?.detail || error.message));
    }
  };

  const startEdit = (doc) => {
    setEditingDoc({
      ...doc,
      name: doc.name || "",
      topic: doc.topic || "General",
      location: doc.location || "General",
      source: doc.source || "Web Admin",
      newFile: null,
    });
  };

  const handleUpdate = async () => {
    if (!editingDoc.newFile) {
      return alert(
        "Vui lòng chọn một file mới (PDF/Word/Txt) để cập nhật tài liệu này!"
      );
    }

    const formData = new FormData();
    const targetId = editingDoc.file_id || editingDoc.id;

    formData.append("file", editingDoc.newFile);
    formData.append("topic", editingDoc.topic);
    formData.append("location", editingDoc.location);
    formData.append("name", editingDoc.name);
    formData.append("source", editingDoc.source);

    try {
      setLoading(true);
      await api.put(`/admin/knowledge/${targetId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Cập nhật tài liệu thành công!");
      setEditingDoc(null);
      fetchDocuments();
    } catch (error) {
      console.error("Update error:", error);
      alert("Lỗi cập nhật: " + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Bạn muốn đăng xuất?")) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      window.location.href = "/login";
    }
  };

  return (
    <div style={styles.mainContainer}>
      <header style={styles.header}>
        <div style={styles.logoArea}>
          <h1 style={styles.appTitle}>Nomado Knowledge Base</h1>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Đăng xuất ↪
        </button>
      </header>

      <div style={styles.contentWrapper}>
        <div style={styles.tabContainer}>
          <button
            onClick={() => setActiveTab("import")}
            style={activeTab === "import" ? styles.activeTab : styles.tab}
          >
            📤 Import Dữ Liệu
          </button>
          <button
            onClick={() => setActiveTab("manage")}
            style={activeTab === "manage" ? styles.activeTab : styles.tab}
          >
            📋 Quản Lý & Chỉnh Sửa
          </button>
        </div>

        <div style={styles.card}>
          {activeTab === "import" && (
            <div style={styles.fadeIn}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>Tải lên tài liệu mới</h3>
                <p style={styles.sectionSubtitle}>
                  Chọn loại file và điền thông tin metadata.
                </p>
              </div>

              <div style={{ display: "flex", gap: 15, marginBottom: 30 }}>
                <button
                  onClick={() => setImportType("excel")}
                  style={
                    importType === "excel"
                      ? styles.typeBtnActive
                      : styles.typeBtn
                  }
                >
                  📊 File Excel (.xlsx)
                </button>
                <button
                  onClick={() => setImportType("doc")}
                  style={
                    importType === "doc" ? styles.typeBtnActive : styles.typeBtn
                  }
                >
                  📄 Tài liệu (.pdf, .docx)
                </button>
              </div>

              <div style={styles.uploadZone}>
                <label style={styles.label}>Chọn File từ máy tính:</label>
                <input
                  id="fileInput"
                  type="file"
                  style={styles.fileInput}
                  accept={
                    importType === "excel" ? ".xlsx, .xls" : ".pdf, .docx, .txt"
                  }
                  onChange={(e) => {
                    setFile(e.target.files[0]);
                    if (e.target.files[0] && !docName)
                      setDocName(e.target.files[0].name);
                  }}
                />
              </div>

              {importType === "doc" && (
                <div style={styles.grid}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Tên hiển thị:</label>
                    <input
                      style={styles.input}
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="Nhập tên tài liệu..."
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Nguồn (Source):</label>
                    <input
                      style={styles.input}
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Chủ đề (Topic):</label>
                    <input
                      style={styles.input}
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Địa điểm (Location):</label>
                    <input
                      style={styles.input}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div style={{ marginTop: 30, textAlign: "right" }}>
                <button
                  onClick={handleUpload}
                  disabled={loading}
                  style={loading ? styles.disabledBtn : styles.primaryBtn}
                >
                  {loading ? "⏳ Đang xử lý..." : "🚀 Bắt đầu Upload"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "manage" && (
            <div style={styles.fadeIn}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 25,
                }}
              >
                <div>
                  <h3 style={styles.sectionTitle}>Danh sách tài liệu</h3>
                  <p style={styles.sectionSubtitle}>
                    Quản lý, cập nhật hoặc xóa tài liệu khỏi hệ thống.
                  </p>
                </div>
                <button onClick={fetchDocuments} style={styles.refreshBtn}>
                  🔄 Làm mới dữ liệu
                </button>
              </div>

              {editingDoc ? (
                <div style={styles.editBox}>
                  <h4
                    style={{
                      marginTop: 0,
                      color: "#856404",
                      borderBottom: "1px solid #ffeeba",
                      paddingBottom: 10,
                    }}
                  >
                    ✏️ Cập nhật tài liệu:{" "}
                    <span style={{ color: "#333" }}>{editingDoc.name}</span>
                  </h4>

                  <div style={styles.grid}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Tên hiển thị:</label>
                      <input
                        style={styles.input}
                        value={editingDoc.name}
                        onChange={(e) =>
                          setEditingDoc({ ...editingDoc, name: e.target.value })
                        }
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Chủ đề (Topic):</label>
                      <input
                        style={styles.input}
                        value={editingDoc.topic}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            topic: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Nguồn (Source):</label>
                      <input
                        style={styles.input}
                        value={editingDoc.source}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            source: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Địa điểm (Location):</label>
                      <input
                        style={styles.input}
                        value={editingDoc.location}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            location: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div style={{ ...styles.formGroup, gridColumn: "span 2" }}>
                      <label style={{ ...styles.label, color: "#c0392b" }}>
                        📂 Chọn File mới (Bắt buộc):
                      </label>
                      <div
                        style={{
                          border: "2px dashed #e74c3c",
                          padding: "15px",
                          borderRadius: "6px",
                          backgroundColor: "#fff",
                        }}
                      >
                        <input
                          type="file"
                          accept=".pdf, .docx, .txt"
                          style={{ width: "100%", fontSize: "15px" }}
                          onChange={(e) =>
                            setEditingDoc({
                              ...editingDoc,
                              newFile: e.target.files[0],
                            })
                          }
                        />
                        <p
                          style={{
                            margin: "10px 0 0 0",
                            fontSize: "13px",
                            color: "#e74c3c",
                            fontStyle: "italic",
                          }}
                        >
                          * Lưu ý: Hệ thống sẽ xóa hoàn toàn dữ liệu cũ của tài
                          liệu này và nạp lại từ file bạn vừa chọn.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 25,
                      display: "flex",
                      gap: 10,
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      onClick={() => setEditingDoc(null)}
                      style={styles.secondaryBtn}
                      disabled={loading}
                    >
                      Hủy bỏ
                    </button>

                    <button
                      onClick={handleUpdate}
                      disabled={loading}
                      style={{
                        ...styles.primaryBtn,
                        opacity: editingDoc.newFile ? 1 : 0.6,
                        cursor: editingDoc.newFile ? "pointer" : "not-allowed",
                      }}
                      title={
                        !editingDoc.newFile ? "Vui lòng chọn file trước" : ""
                      }
                    >
                      {loading ? "⏳ Đang cập nhật..." : "💾 Lưu thay đổi"}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={styles.tableWrapper}>
                  {isFetching ? (
                    <div
                      style={{
                        padding: 40,
                        textAlign: "center",
                        color: "#666",
                      }}
                    >
                      ⏳ Đang tải dữ liệu...
                    </div>
                  ) : (
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>ID</th>
                          <th style={styles.th}>Tên tài liệu</th>
                          <th style={styles.th}>Chủ đề</th>
                          <th style={styles.th}>Nguồn</th>
                          <th style={styles.th} width="160">
                            Hành động
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.length > 0 ? (
                          documents.map((doc, idx) => (
                            <tr key={idx} style={styles.tr}>
                              <td style={styles.td}>
                                <span style={styles.idBadge}>
                                  {doc.file_id || doc.id}
                                </span>
                              </td>
                              <td style={{ ...styles.td, fontWeight: 500 }}>
                                {doc.name}
                              </td>
                              <td style={styles.td}>{doc.topic}</td>
                              <td style={styles.td}>{doc.source}</td>
                              <td style={styles.td}>
                                <div style={{ display: "flex", gap: 8 }}>
                                  <button
                                    onClick={() => startEdit(doc)}
                                    style={styles.actionBtnEdit}
                                  >
                                    Sửa
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDelete(doc.file_id || doc.id)
                                    }
                                    style={styles.actionBtnDelete}
                                  >
                                    Xóa
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="5"
                              style={{
                                textAlign: "center",
                                padding: 40,
                                color: "#888",
                              }}
                            >
                              📭 Chưa có dữ liệu nào.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  mainContainer: {
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    backgroundColor: "#f4f7f6",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
  },

  header: {
    backgroundColor: "#2c3e50",
    color: "white",
    padding: "0 40px",
    height: "70px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  },
  logoArea: { display: "flex", alignItems: "center" },
  appTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.4)",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    transition: "all 0.2s",
  },

  contentWrapper: {
    maxWidth: "1000px",
    width: "90%",
    margin: "30px auto",
  },

  tabContainer: {
    display: "flex",
    gap: "5px",
    marginBottom: "0",
  },
  tab: {
    padding: "12px 25px",
    cursor: "pointer",
    background: "#e0e0e0",
    border: "none",
    borderTopLeftRadius: "8px",
    borderTopRightRadius: "8px",
    fontSize: "15px",
    color: "#555",
    fontWeight: "500",
  },
  activeTab: {
    padding: "12px 25px",
    cursor: "pointer",
    background: "#ffffff",
    border: "none",
    borderTopLeftRadius: "8px",
    borderTopRightRadius: "8px",
    fontSize: "15px",
    color: "#2c3e50",
    fontWeight: "bold",
    boxShadow: "0 -2px 5px rgba(0,0,0,0.02)",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "0 8px 8px 8px",
    padding: "40px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
    minHeight: "400px",
  },
  sectionHeader: {
    marginBottom: "30px",
    borderBottom: "1px solid #eee",
    paddingBottom: "15px",
  },
  sectionTitle: { margin: "0 0 5px 0", fontSize: "22px", color: "#2c3e50" },
  sectionSubtitle: { margin: 0, color: "#7f8c8d", fontSize: "14px" },

  uploadZone: {
    border: "2px dashed #bdc3c7",
    padding: "30px",
    borderRadius: "8px",
    textAlign: "center",
    marginBottom: "30px",
    backgroundColor: "#fafafa",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "25px",
  },
  formGroup: { marginBottom: "5px" },
  label: {
    display: "block",
    marginBottom: "8px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#34495e",
  },
  input: {
    width: "100%",
    padding: "12px 15px",
    borderRadius: "6px",
    border: "1px solid #dcdcdc",
    fontSize: "15px",
    boxSizing: "border-box",
    transition: "border 0.2s",
    outline: "none",
  },
  fileInput: { fontSize: "15px" },

  primaryBtn: {
    padding: "12px 30px",
    background: "linear-gradient(to right, #3498db, #2980b9)",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    boxShadow: "0 2px 5px rgba(52, 152, 219, 0.3)",
  },
  disabledBtn: {
    padding: "12px 30px",
    background: "#bdc3c7",
    color: "white",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "not-allowed",
  },
  secondaryBtn: {
    padding: "10px 20px",
    background: "#95a5a6",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "500",
  },
  refreshBtn: {
    padding: "8px 15px",
    background: "#fff",
    border: "1px solid #dcdcdc",
    borderRadius: "4px",
    cursor: "pointer",
    color: "#2c3e50",
    fontSize: "14px",
    fontWeight: "500",
  },

  typeBtn: {
    padding: "10px 20px",
    border: "1px solid #ddd",
    background: "#fff",
    borderRadius: "20px",
    cursor: "pointer",
    color: "#666",
    fontSize: "14px",
  },
  typeBtnActive: {
    padding: "10px 20px",
    border: "1px solid #3498db",
    background: "#ebf5fb",
    borderRadius: "20px",
    cursor: "pointer",
    color: "#2980b9",
    fontWeight: "600",
    fontSize: "14px",
  },

  editBox: {
    background: "#fff9db",
    border: "1px solid #ffeeba",
    padding: "25px",
    borderRadius: "8px",
    marginBottom: "30px",
  },

  tableWrapper: {
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    overflow: "hidden",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "15px" },
  th: {
    textAlign: "left",
    padding: "15px 20px",
    backgroundColor: "#f8f9fa",
    borderBottom: "2px solid #e9ecef",
    color: "#495057",
    fontWeight: "600",
  },
  tr: { borderBottom: "1px solid #e9ecef" },
  td: { padding: "15px 20px", verticalAlign: "middle", color: "#2c3e50" },
  idBadge: {
    background: "#e8e8e8",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontFamily: "monospace",
    color: "#555",
  },
  actionBtnEdit: {
    padding: "6px 12px",
    background: "#f39c12",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "13px",
  },
  actionBtnDelete: {
    padding: "6px 12px",
    background: "#e74c3c",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "13px",
  },

  fadeIn: { animation: "fadeIn 0.3s ease-in-out" },
};

export default KnowledgeManager;
