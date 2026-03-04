import React, { useMemo, useState, useEffect } from 'react';
import type { Box } from '../types/Box';
import '../css/Components.css';

export type Column<T> = {
  key: keyof T | string;
  title: string;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  rowKey?: keyof T | ((row: T) => string | number);
  onEdit?: (row: T) => void;
  pageSize?: number;
};

function getRowId<T>(row: T, rowKey?: keyof T | ((r: T) => string | number)) {
  if (!rowKey) return JSON.stringify(row);
  if (typeof rowKey === 'function') return rowKey(row);
  return String((row as any)[rowKey]);
}

export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading,
  rowKey,
  onEdit,
  pageSize = 5,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  useEffect(() => {   
    setCurrentPage(1);
  }, [data]);

 // console.log('DataTable render: currentPage=', currentPage, 'totalPages=', totalPages, 'data length=', data.length);
  const pageData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;

    return data.slice(start, start + pageSize);
  }, [data, currentPage, pageSize]);

  return (
    <div className="dt-table">
      <div className="dt-header">
        {columns.map((col) => (
          <div key={String(col.key)} className="dt-cell dt-cell-header" style={{ width: col.width }}>
            {col.title}
          </div>
        ))}
        {onEdit && <div className="dt-cell dt-cell-header">Actions</div>}
      </div>

      {loading ? (
        <div className="dt-row">
          <div className="dt-cell" style={{ gridColumn: '1 / -1' }}>
            Data is loading...
          </div>
        </div>
      ) : pageData.length === 0 ? (
        <div className="dt-row">
          <div className="dt-cell" style={{ gridColumn: '1 / -1' }}>
            No data
          </div>
        </div>
      ) : (
        pageData.map((row) => (
          <div key={String(getRowId(row, rowKey))} className="dt-row">
            {columns.map((col) => (
              <div key={String(col.key)} className="dt-cell">
                {col.render ? col.render((row as any)[col.key as string], row) : (row as any)[col.key as string]}
              </div>
            ))}
            {onEdit && (
              <div className="dt-cell">
                <button onClick={() => onEdit(row)}>Edit</button>
              </div>
            )}
          </div>
        ))
      )}

      <div className="dt-footer">
        <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
          Prev
        </button>
        <span className="dt-page-indicator">{currentPage} / {totalPages}</span>
        <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}

// Simple default export for Box usage elsewhere if needed
export const BoxTable = (props: Omit<DataTableProps<Box>, 'columns'> & { columns?: Column<Box>[] }) => {
  const defaultCols: Column<Box>[] = [
    { key: 'id', title: 'id' },
    { key: 'english', title: 'english' },
    { key: 'chinese', title: 'chinese' },
  ];
  return <DataTable<Box> columns={props.columns ?? defaultCols} {...(props as any)} />;
};
