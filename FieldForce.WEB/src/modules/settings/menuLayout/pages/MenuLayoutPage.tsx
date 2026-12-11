import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronDown,
  faChevronRight,
  faCopy,
  faEye,
  faEyeSlash,
  faFileLines,
  faFolder,
  faFolderPlus,
  faGripVertical,
  faPen,
  faPlus,
  faRotateLeft,
  faSave,
  faSearch,
  faSpinner,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../../../common/hooks/useAuth";
import { useMenu } from "../../../../menucontext";
import { FormInput } from "../../../../common/components/Forms";
import { ToastContainer, type ToastMessage } from "../../../../common/components/Toast";
import {
  menuLayoutService,
  type AvailableFormItem,
  type MenuLayoutItem,
  type MenuLayoutSaveNode,
} from "../services/MenuLayoutService";

interface TreeNode {
  key: string;
  formId: number;
  menuText: string;
  parentId: number;
  displayRank: number;
  isVisible: boolean;
  isFolder: boolean;
  menuType: string;
  navigationUrl: string;
  isOverride: boolean;
  children: TreeNode[];
}

function buildHierarchy(flat: MenuLayoutItem[]): TreeNode[] {
  const byFormId = new Map<number, TreeNode>();
  const roots: TreeNode[] = [];

  const sorted = [...flat].sort((a, b) => a.displayRank - b.displayRank || a.formId - b.formId);
  for (const item of sorted) {
    const node: TreeNode = {
      key: `f_${item.formId}`,
      formId: item.formId,
      menuText: item.menuText,
      parentId: item.parentId,
      displayRank: item.displayRank,
      isVisible: item.isVisible,
      isFolder: item.isFolder,
      menuType: item.menuType || "M",
      navigationUrl: item.navigationUrl || "",
      isOverride: item.isOverride,
      children: [],
    };
    byFormId.set(item.formId, node);
  }

  for (const item of sorted) {
    const node = byFormId.get(item.formId);
    if (!node) continue;
    const parent = item.parentId > 1 ? byFormId.get(item.parentId) : undefined;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

function flattenHierarchy(nodes: TreeNode[], parentId = 1, parentKey = ""): MenuLayoutSaveNode[] {
  const out: MenuLayoutSaveNode[] = [];
  nodes.forEach((n, idx) => {
    out.push({
      tempKey: n.key,
      formId: n.formId,
      menuText: n.menuText,
      parentKey,
      parentId,
      displayRank: idx + 1,
      isVisible: n.isVisible,
      isFolder: n.isFolder || n.children.length > 0,
      menuType: n.menuType || "M",
    });
    if (n.children.length > 0) {
      out.push(...flattenHierarchy(n.children, n.formId, n.key));
    }
  });
  return out;
}

export default function MenuLayoutPage() {
  const { user } = useAuth();
  const { refreshMenus } = useMenu();
  const clientId = Number((user as Record<string, unknown> | null)?.clientId ?? 1) || 1;

  const [tree, setTree] = useState<TreeNode[]>([]);
  const [forms, setForms] = useState<AvailableFormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formSearch, setFormSearch] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [draggedForm, setDraggedForm] = useState<AvailableFormItem | null>(null);
  const [cloneSource, setCloneSource] = useState<AvailableFormItem | null>(null);
  const [cloneName, setCloneName] = useState("");
  const [cloning, setCloning] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage["type"] = "success") => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), message, type }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [layoutRes, formsRes] = await Promise.all([
        menuLayoutService.getLayout(clientId),
        menuLayoutService.getAvailableForms(),
      ]);
      if (layoutRes.code === 200 && Array.isArray(layoutRes.data)) {
        const built = buildHierarchy(layoutRes.data);
        setTree(built);
        const exp: Record<string, boolean> = {};
        built.forEach((n) => {
          if (n.children.length > 0) exp[n.key] = true;
        });
        setExpandedKeys(exp);
      }
      if (formsRes.code === 200 && Array.isArray(formsRes.data)) {
        setForms(formsRes.data);
      }
    } catch {
      showToast("Failed to load Menu Layout.", "danger");
    } finally {
      setLoading(false);
    }
  }, [clientId, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    let total = 0;
    let visible = 0;
    const activeIds = new Set<number>();
    const walk = (nodes: TreeNode[]) => {
      for (const n of nodes) {
        total++;
        if (n.isVisible) visible++;
        if (n.formId > 0) activeIds.add(n.formId);
        if (n.children.length > 0) walk(n.children);
      }
    };
    walk(tree);
    return { total, visible, activeIds };
  }, [tree]);

  const filteredForms = useMemo(() => {
    const q = formSearch.trim().toLowerCase();
    if (!q) return forms;
    return forms.filter(
      (f) =>
        f.menuText.toLowerCase().includes(q) ||
        f.navigationUrl.toLowerCase().includes(q) ||
        f.controller.toLowerCase().includes(q)
    );
  }, [forms, formSearch]);

  const handleToggleAll = () => {
    const anyExpanded = Object.values(expandedKeys).some(Boolean);
    if (anyExpanded) {
      setExpandedKeys({});
    } else {
      const next: Record<string, boolean> = {};
      const walk = (nodes: TreeNode[]) => {
        nodes.forEach((n) => {
          if (n.children.length > 0 || n.isFolder) next[n.key] = true;
          walk(n.children);
        });
      };
      walk(tree);
      setExpandedKeys(next);
    }
  };

  const handleCreateFolder = () => {
    setNewFolderName("");
    setFolderModalOpen(true);
  };

  const handleConfirmCreateFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      showToast("Please enter a folder name.", "danger");
      return;
    }
    const key = `folder_${Date.now()}`;
    setTree((prev) => [
      ...prev,
      {
        key,
        formId: 0,
        menuText: trimmed,
        parentId: 1,
        displayRank: prev.length + 1,
        isVisible: true,
        isFolder: true,
        menuType: "M",
        navigationUrl: "",
        isOverride: true,
        children: [],
      },
    ]);
    setExpandedKeys((prev) => ({ ...prev, [key]: true }));
    setFolderModalOpen(false);
    setNewFolderName("");
  };

  const handleStartRename = (node: TreeNode) => {
    setEditingKey(node.key);
    setEditingName(node.menuText);
  };

  const handleSaveRename = () => {
    if (!editingKey) return;
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingKey(null);
      return;
    }
    const updateNode = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((n) => ({
        ...n,
        menuText: n.key === editingKey ? trimmed : n.menuText,
        children: updateNode(n.children),
      }));
    setTree((prev) => updateNode(prev));
    setEditingKey(null);
  };

  const handleToggleVisibility = (key: string) => {
    const toggle = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((n) => ({
        ...n,
        isVisible: n.key === key ? !n.isVisible : n.isVisible,
        children: toggle(n.children),
      }));
    setTree((prev) => toggle(prev));
  };

  const handleDeleteNode = (key: string) => {
    const remove = (nodes: TreeNode[]): TreeNode[] =>
      nodes
        .filter((n) => n.key !== key)
        .map((n) => ({ ...n, children: remove(n.children) }));
    setTree((prev) => remove(prev));
  };

  const handleAddFormToRoot = (form: AvailableFormItem) => {
    if (counts.activeIds.has(form.formId)) {
      showToast(`${form.menuText} is already in the menu.`, "danger");
      return;
    }
    setTree((prev) => [
      ...prev,
      {
        key: `f_${form.formId}`,
        formId: form.formId,
        menuText: form.menuText,
        parentId: 1,
        displayRank: prev.length + 1,
        isVisible: true,
        isFolder: false,
        menuType: form.menuType || "M",
        navigationUrl: form.navigationUrl || "",
        isOverride: true,
        children: [],
      },
    ]);
  };

  const handleOpenCloneModal = (form: AvailableFormItem) => {
    setCloneSource(form);
    setCloneName(`${form.menuText} Copy`);
  };

  const handleCloneConfirm = async () => {
    if (!cloneSource) return;
    const name = cloneName.trim();
    if (!name) {
      showToast("Please enter a name for the cloned form.", "danger");
      return;
    }
    setCloning(true);
    try {
      const res = await menuLayoutService.cloneForm(clientId, cloneSource.formId, name);
      if (res.code === 200) {
        showToast(`Cloned "${cloneSource.menuText}" as "${name}".`, "success");
        setCloneSource(null);
        setCloneName("");
        await refreshMenus();
        await loadData();
      } else {
        showToast(res.message || "Failed to clone form.", "danger");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to clone form.", "danger");
    } finally {
      setCloning(false);
    }
  };

  const handleDeleteAvailableForm = async (form: AvailableFormItem) => {
    try {
      const inUseRes = await menuLayoutService.checkFormInUse(form.formId);
      if (inUseRes.code === 200 && inUseRes.data?.isInUse) {
        showToast(inUseRes.data.reason || "Form is currently in use.", "danger");
        return;
      }
      if (!window.confirm(`Delete "${form.menuText}" from available forms?`)) return;
      const res = await menuLayoutService.deleteForm(form.formId);
      if (res.code === 200) {
        showToast("Form deleted successfully.", "success");
        await refreshMenus();
        await loadData();
      } else {
        showToast(res.message || "Failed to delete form.", "danger");
      }
    } catch {
      showToast("Failed to delete form.", "danger");
    }
  };

  const handleDropOnNode = (targetKey: string, dropInsideFolder = false) => {
    if (draggedForm) {
      if (counts.activeIds.has(draggedForm.formId)) {
        showToast(`${draggedForm.menuText} is already in the menu.`, "danger");
        setDraggedForm(null);
        return;
      }
      const newNode: TreeNode = {
        key: `f_${draggedForm.formId}`,
        formId: draggedForm.formId,
        menuText: draggedForm.menuText,
        parentId: 1,
        displayRank: 1,
        isVisible: true,
        isFolder: false,
        menuType: draggedForm.menuType || "M",
        navigationUrl: draggedForm.navigationUrl || "",
        isOverride: true,
        children: [],
      };
      setDraggedForm(null);
      setTree((prev) => {
        if (!dropInsideFolder) {
          const idx = prev.findIndex((n) => n.key === targetKey);
          if (idx >= 0) {
            const copy = [...prev];
            copy.splice(idx + 1, 0, newNode);
            return copy;
          }
          return [...prev, newNode];
        }
        const insertInto = (nodes: TreeNode[]): TreeNode[] =>
          nodes.map((n) =>
            n.key === targetKey
              ? { ...n, isFolder: true, children: [...n.children, newNode] }
              : { ...n, children: insertInto(n.children) }
          );
        return insertInto(prev);
      });
      return;
    }

    if (!draggedKey || draggedKey === targetKey) return;

    let extracted: TreeNode | null = null;
    const removeNode = (nodes: TreeNode[]): TreeNode[] =>
      nodes.reduce<TreeNode[]>((acc, n) => {
        if (n.key === draggedKey) {
          extracted = n;
          return acc;
        }
        acc.push({ ...n, children: removeNode(n.children) });
        return acc;
      }, []);

    setTree((prev) => {
      const cleaned = removeNode(prev);
      if (!extracted) return prev;
      const itemToPlace = extracted;

      if (dropInsideFolder) {
        const insertInside = (nodes: TreeNode[]): TreeNode[] =>
          nodes.map((n) =>
            n.key === targetKey
              ? { ...n, isFolder: true, children: [...n.children, itemToPlace] }
              : { ...n, children: insertInside(n.children) }
          );
        return insertInside(cleaned);
      }

      const insertAfter = (nodes: TreeNode[]): { next: TreeNode[]; placed: boolean } => {
        const idx = nodes.findIndex((n) => n.key === targetKey);
        if (idx >= 0) {
          const copy = [...nodes];
          copy.splice(idx + 1, 0, itemToPlace);
          return { next: copy, placed: true };
        }
        let placed = false;
        const next = nodes.map((n) => {
          if (placed || n.children.length === 0) return n;
          const res = insertAfter(n.children);
          if (res.placed) {
            placed = true;
            return { ...n, children: res.next };
          }
          return n;
        });
        return { next, placed };
      };

      const res = insertAfter(cleaned);
      return res.placed ? res.next : [...cleaned, itemToPlace];
    });
    setDraggedKey(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = flattenHierarchy(tree);
      const res = await menuLayoutService.saveLayout(clientId, payload);
      if (res.code === 200) {
        showToast("Menu layout saved successfully.", "success");
        await refreshMenus();
        await loadData();
      } else {
        showToast(res.message || "Failed to save menu layout.", "danger");
      }
    } catch {
      showToast("Error saving menu layout.", "danger");
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    if (!window.confirm("Reset menu layout back to default?")) return;
    setSaving(true);
    try {
      const res = await menuLayoutService.resetLayout(clientId);
      if (res.code === 200) {
        showToast("Menu layout reset to default.", "success");
        await refreshMenus();
        await loadData();
      } else {
        showToast(res.message || "Failed to reset menu layout.", "danger");
      }
    } catch {
      showToast("Error resetting menu layout.", "danger");
    } finally {
      setSaving(false);
    }
  };

  const renderNode = (node: TreeNode, depth = 0) => {
    const isFolder = node.isFolder || node.children.length > 0;
    const isExpanded = Boolean(expandedKeys[node.key]);
    const isEditing = editingKey === node.key;

    return (
      <div key={node.key} className="space-y-1.5">
        <div
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            setDraggedKey(node.key);
            setDraggedForm(null);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleDropOnNode(node.key, isFolder);
          }}
          className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-2.5 sm:px-3 py-2.5 rounded-xl border transition ${isFolder
            ? "bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-800/50"
            : "bg-white dark:bg-slate-900 border-line dark:border-slate-800"
            } ${!node.isVisible ? "opacity-50" : ""}`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1 basis-full sm:basis-auto">
            <FontAwesomeIcon icon={faGripVertical} className="text-slate-400 cursor-grab text-xs shrink-0" />
            {isFolder && (
              <button
                type="button"
                onClick={() => setExpandedKeys((p) => ({ ...p, [node.key]: !p[node.key] }))}
                className="w-5 h-5 inline-flex items-center justify-center text-slate-500 hover:text-primary"
              >
                <FontAwesomeIcon icon={isExpanded ? faChevronDown : faChevronRight} className="text-[11px]" />
              </button>
            )}
            <FontAwesomeIcon
              icon={isFolder ? faFolder : faFileLines}
              className={isFolder ? "text-amber-500 text-xs shrink-0" : "text-indigo-500 text-xs shrink-0"}
            />

            {isEditing ? (
              <div className="flex items-center gap-1.5 flex-1 max-w-xs">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveRename()}
                  autoFocus
                  className="w-full px-2 py-1 text-xs rounded-lg border border-primary bg-white dark:bg-slate-800"
                />
                <button type="button" onClick={handleSaveRename} className="text-emerald-600 px-1.5">
                  <FontAwesomeIcon icon={faCheck} className="text-xs" />
                </button>
                <button type="button" onClick={() => setEditingKey(null)} className="text-slate-400 px-1">
                  <FontAwesomeIcon icon={faXmark} className="text-xs" />
                </button>
              </div>
            ) : (
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-secondary dark:text-white truncate">
                    {node.menuText}
                  </span>
                  {node.isOverride && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
                      OVERRIDE
                    </span>
                  )}
                </div>
                {node.navigationUrl && (
                  <p className="text-[10px] text-secondary-sub truncate">{node.navigationUrl}</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 ml-auto">
            <button
              type="button"
              onClick={() => handleStartRename(node)}
              className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 inline-flex items-center justify-center"
              title="Rename"
            >
              <FontAwesomeIcon icon={faPen} className="text-[11px]" />
            </button>
            <button
              type="button"
              onClick={() => handleToggleVisibility(node.key)}
              className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 inline-flex items-center justify-center"
              title={node.isVisible ? "Hide" : "Show"}
            >
              <FontAwesomeIcon icon={node.isVisible ? faEye : faEyeSlash} className="text-[11px]" />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteNode(node.key)}
              className="w-7 h-7 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 inline-flex items-center justify-center"
              title="Remove"
            >
              <FontAwesomeIcon icon={faTrash} className="text-[11px]" />
            </button>
          </div>
        </div>

        {isFolder && isExpanded && node.children.length > 0 && (
          <div className={`pl-3 sm:pl-6 ml-1.5 sm:ml-3 border-l-2 border-slate-200 dark:border-slate-700 space-y-1.5 ${depth > 2 ? "pl-2 sm:pl-3" : ""}`}>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-secondary dark:text-white tracking-tight">Menu Layout</h1>
          <p className="text-xs text-secondary-sub dark:text-slate-400">
            Configure client-wise navigation. Rename menus, drag and drop items, or add new pages from the list.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCreateFolder}
            className="px-3.5 py-2 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-secondary dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <FontAwesomeIcon icon={faFolderPlus} />
            <span>Create Folder</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleResetToDefault()}
            className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs font-semibold text-rose-600 hover:bg-rose-100 inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faRotateLeft} />
            <span>Reset to Default Layout</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
            <span>Save Layout</span>
          </button>
        </div>
      </div>

      {/* Main Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Active Sidebar Menu Hierarchy */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-2 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h2 className="text-xs font-bold text-secondary dark:text-white">Active Sidebar Menu Hierarchy</h2>
              <button
                type="button"
                onClick={handleToggleAll}
                className="px-2.5 py-1 rounded-lg border border-line dark:border-slate-700 text-[11px] font-semibold text-secondary-body hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {Object.values(expandedKeys).some(Boolean) ? "Collapse All" : "Expand All"}
              </button>
            </div>
            <span className="text-[11px] font-medium text-secondary-sub whitespace-nowrap">
              Active Count: {counts.visible} / {counts.total}
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-secondary-sub">
              <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
              Loading menu hierarchy...
            </div>
          ) : (
            <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
              {tree.map((node) => renderNode(node, 0))}
            </div>
          )}
        </div>

        {/* Right: Available Pages / Forms */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-2 shadow-sm space-y-2">
          <h2 className="text-xs font-bold text-secondary dark:text-white pb-2 border-b border-line dark:border-slate-800">
            Available Pages / Forms
          </h2>

          <div className="relative">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
            />
            <input
              type="text"
              value={formSearch}
              onChange={(e) => setFormSearch(e.target.value)}
              placeholder="Search pages..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-line dark:border-slate-700 bg-surface dark:bg-slate-800 text-xs"
            />
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {filteredForms.map((f) => {
              const isAdded = counts.activeIds.has(f.formId);
              return (
                <div
                  key={f.formId}
                  draggable
                  onDragStart={() => {
                    setDraggedForm(f);
                    setDraggedKey(null);
                  }}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-line dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-secondary dark:text-white truncate">
                        {f.menuText}
                      </span>
                      {isAdded && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          ADDED
                        </span>
                      )}
                    </div>
                    {f.navigationUrl && (
                      <p className="text-[10px] text-secondary-sub truncate">{f.navigationUrl}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-auto">
                    {f.isApplicableClone && (
                      <button
                        type="button"
                        onClick={() => handleOpenCloneModal(f)}
                        className="w-7 h-7 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-600 inline-flex items-center justify-center transition"
                        title="Clone Form"
                      >
                        <FontAwesomeIcon icon={faCopy} className="text-[11px]" />
                      </button>
                    )}
                    {!isAdded && f.formId > 235 && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteAvailableForm(f)}
                        className="w-7 h-7 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 inline-flex items-center justify-center transition"
                        title="Delete Cloned Form"
                      >
                        <FontAwesomeIcon icon={faTrash} className="text-[11px]" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAddFormToRoot(f)}
                      className="w-7 h-7 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-primary hover:text-white text-secondary inline-flex items-center justify-center transition"
                      title="Add to Menu"
                    >
                      <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {cloneSource &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-2"
            onClick={() => !cloning && setCloneSource(null)}
          >
            <div
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-line dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={faCopy} className="text-sm" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-secondary dark:text-white leading-tight">
                      Clone Form
                    </h3>
                    <p className="text-[11px] text-secondary-sub dark:text-slate-400">
                      Create a copy of <span className="font-semibold text-secondary dark:text-slate-200">{cloneSource.menuText}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={cloning}
                  onClick={() => setCloneSource(null)}
                  className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center transition"
                >
                  <FontAwesomeIcon icon={faXmark} className="text-xs" />
                </button>
              </div>

              <div className="p-5">
                <FormInput
                  label="New Form Name"
                  required
                  value={cloneName}
                  onChange={setCloneName}
                  placeholder="Enter cloned form name..."
                  disabled={cloning}
                />
              </div>

              <div className="px-5 py-3.5 border-t border-line dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={cloning}
                  onClick={() => setCloneSource(null)}
                  className="px-4 py-2 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-secondary-body dark:text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={cloning}
                  onClick={() => void handleCloneConfirm()}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition"
                >
                  <FontAwesomeIcon icon={cloning ? faSpinner : faCopy} spin={cloning} />
                  <span>{cloning ? "Cloning..." : "Clone Form"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {folderModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-2"
            onClick={() => setFolderModalOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-line dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={faFolderPlus} className="text-sm" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-secondary dark:text-white leading-tight">
                      Create Folder
                    </h3>
                    <p className="text-[11px] text-secondary-sub dark:text-slate-400">
                      Add a new parent group to the sidebar menu
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFolderModalOpen(false)}
                  className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center transition"
                >
                  <FontAwesomeIcon icon={faXmark} className="text-xs" />
                </button>
              </div>

              <div className="p-5">
                <FormInput
                  label="Folder Name"
                  required
                  value={newFolderName}
                  onChange={setNewFolderName}
                  placeholder="e.g. Dynamic Reports"
                />
              </div>

              <div className="px-5 py-3.5 border-t border-line dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFolderModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-secondary-body dark:text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCreateFolder}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
                >
                  <FontAwesomeIcon icon={faFolderPlus} />
                  <span>Create Folder</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
