// Table.tsx
import React, { useMemo, useState, useCallback } from 'react';

import Popover from '@mui/material/Popover';
import MenuList from '@mui/material/MenuList';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import {
  Box,
  Table,
  Paper,
  Avatar,
  Tooltip,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  IconButton,
  Typography,
  AvatarGroup,
  TableContainer,
  TableSortLabel,
  TablePagination,
} from '@mui/material';

import { isUrl, truncateText, snakeCaseToWords } from 'src/utils/function';

import { Iconify } from 'src/components/iconify';

import { TableToolbar } from './toolBar';
import { ColorPreview } from '../color-utils';

// Helper component for truncated text with tooltip
const TruncatedText = ({ text, maxLength = 70 }: { text: string; maxLength?: number }) => {
  const isTruncated = text && text.length > maxLength;
  const displayText = isTruncated ? truncateText(text, maxLength) : text;

  if (!isTruncated) {
    return <span>{displayText}</span>;
  }

  return (
    <Tooltip title={text} arrow placement="top">
      <span style={{ cursor: 'help' }}>{displayText}</span>
    </Tooltip>
  );
};

export interface Column<T> {
  id: keyof T;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  format?: (value: any, row: T) => string;
  isAvatar?: boolean;
  isDate?: boolean;
  originalText?: boolean;
  isStatus?: boolean;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  defaultSortColumn: keyof T;
  showAction?: boolean;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onView?: (row: T) => void;
  onStatusChange?: (newStatus: boolean, row: T) => void;
  onRowClick?: (row: T) => void;
  showSearch?: boolean;
}

function CustomTable<T extends { id: string | number }>({
  data,
  columns,
  defaultSortColumn,
  showAction = false,
  onEdit,
  onDelete,
  onView,
  onStatusChange,
  onRowClick,
  showSearch = true,
}: TableProps<T>) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState<keyof T>(defaultSortColumn);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [filterText, setFilterText] = useState('');
  const [openPopover, setOpenPopover] = useState<{ el: HTMLButtonElement | null; row: T | null }>({
    el: null,
    row: null,
  });

  const handleOpenPopover = useCallback((event: React.MouseEvent<HTMLButtonElement>, row: T) => {
    setOpenPopover({ el: event.currentTarget, row });
  }, []);

  const handleClosePopover = useCallback(() => {
    setOpenPopover({ el: null, row: null });
  }, []);

  const handleChangePage = useCallback((event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  }, []);

  const handleRequestSort = useCallback(
    (property: keyof T) => {
      setOrder((prev) => (orderBy === property && prev === 'asc' ? 'desc' : 'asc'));
      setOrderBy(property);
    },
    [orderBy]
  );

  const handleFilterChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setFilterText(event.target.value);
    setPage(0);
  }, []);

  const filteredData = useMemo(
    () =>
      data.filter((row) =>
        Object.values(row).some(
          (value) => value && value.toString().toLowerCase().includes(filterText.toLowerCase())
        )
      ),
    [data, filterText]
  );

  const sortedData = useMemo(
    () =>
      [...filteredData].sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];
        return (order === 'asc' ? 1 : -1) * (aValue < bValue ? -1 : aValue > bValue ? 1 : 0);
      }),
    [filteredData, orderBy, order]
  );

  const paginatedData = useMemo(
    () => sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sortedData, page, rowsPerPage]
  );

  const notFound = !filteredData.length && !!filterText;
  const renderCellContent = useCallback(
    (column: Column<T>, value: any, row: any): React.ReactNode => {
      const getNestedValue = (obj: any, path: string) =>
        path.split('.').reduce((acc, part) => acc?.[part], obj);

      // Check for orderID or productID
      if (column.id === 'orderId' || column.id === 'productId') {
        return (
          <Typography variant="body1" sx={{ color: 'primary.main', fontSize: 'small' }}>
            {value}
          </Typography>
        );
      }

      // If the column id contains a dot, it's a nested path
      if (column.id.toString().includes('.')) {
        if (column.format) {
          return column.format(value, row);
        }
        return getNestedValue(row, column.id.toString()) || '-';
      }

      if (column.isStatus) {
        return (
          <Box
            component="button"
            onClick={() => onStatusChange?.(!value, row)}
            sx={{
              py: 0.5,
              px: 2,
              borderRadius: 1,
              border: 'none',
              cursor: 'pointer',
              bgcolor: value ? 'success.lighter' : 'error.lighter',
              color: value ? 'success.darker' : 'error.darker',
              '&:hover': {
                bgcolor: value ? 'success.light' : 'error.light',
              },
            }}
          >
            {value ? 'Block' : 'Unblock'}
          </Box>
        );
      }
      if (column.isAvatar) {
        if (Array.isArray(value)) {
          return (
            <AvatarGroup max={4}>
              {value.map((img: any, index: number) => (
                <Avatar
                  key={`${img?.url || img || index}-${index}`}
                  src={img?.url || img}
                  alt={`Avatar ${index + 1}`}
                  sx={{ width: 40, height: 40 }}
                />
              ))}
            </AvatarGroup>
          );
        }
        return (
          <Avatar src={value?.url || value || ''} alt="Avatar" sx={{ width: 40, height: 40 }} />
        );
      }

      if (column.isDate) return new Date(value as string).toLocaleString();

      if (column.id === 'colors') return <ColorPreview colors={value} />;
      if (column.id === 'status' || column.id === 'isVerified')
        return typeof value === 'boolean' ? (value ? 'Active' : 'Inactive') : value;
      // if (column.id === 'amount') return `₹${value}`;
      if (isUrl(value)) {
        return (
          <a href={value} target="_blank" rel="noreferrer">
            <TruncatedText text={value} maxLength={30} />
          </a>
        );
      }

      if (column.format) return column.format(value, row);
      if (Array.isArray(value)) return <TruncatedText text={snakeCaseToWords(value.join(', ')) || ''} />;
      
      // Handle objects by converting to string or returning a default value
      if (typeof value === 'object' && value !== null) {
        // If it's an object, try to stringify it or return a fallback
        return <TruncatedText text={JSON.stringify(value)} />;
      }
      
      // Handle null, undefined, or primitive values
      if (value === null || value === undefined) return '-';
      
      const displayValue = column.originalText ? value : snakeCaseToWords(value as string);
      return <TruncatedText text={displayValue || ''} />;
    },
    [onStatusChange]
  );

  return (
    <Paper>
      {showSearch && (
        <TableToolbar numSelected={0} filterName={filterText} onFilterName={handleFilterChange} />
      )}

      <TableContainer>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id as string}
                  align={column.align}
                  style={{ minWidth: column.minWidth }}
                >
                  <TableSortLabel
                    active={orderBy === column.id}
                    direction={orderBy === column.id ? order : 'asc'}
                    onClick={() => handleRequestSort(column.id)}
                  >
                    {column.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              {showAction && <TableCell align="right">Action</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length === 0 || notFound ? (
              <TableRow>
                <TableCell align="center" colSpan={columns.length + (showAction ? 1 : 0)}>
                  <Box sx={{ py: 3 }}>
                    <Typography variant="h6" paragraph>
                      {notFound ? 'Not found' : 'No data found'}
                    </Typography>
                    {notFound && (
                      <Typography variant="body2">
                        No results found for &quot;{filterText}&quot;.
                        <br /> Try checking for typos or using complete words.
                      </Typography>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row) => (
                <TableRow
                  hover
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {columns.map((column) => (
                    <TableCell key={`${row.id}-${column.id as string}`} align={column.align}>
                      {renderCellContent(column, row[column.id], row)}
                    </TableCell>
                  ))}
                  {showAction && (
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton onClick={(event) => handleOpenPopover(event, row)}>
                        <Iconify icon="eva:more-vertical-fill" />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Popover
        open={!!openPopover.el}
        anchorEl={openPopover.el}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList
          disablePadding
          sx={{
            p: 0.5,
            gap: 0.5,
            width: 140,
            display: 'flex',
            flexDirection: 'column',
            [`& .${menuItemClasses.root}`]: {
              px: 1,
              gap: 2,
              borderRadius: 0.75,
              [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
            },
          }}
        >
          {onEdit && (
            <MenuItem
              onClick={() => {
                if (openPopover.row) onEdit(openPopover.row);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:pen-bold" />
              Edit
            </MenuItem>
          )}
          {onView && (
            <MenuItem
              onClick={() => {
                if (openPopover.row) onView(openPopover.row);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:eye-bold" />
              View
            </MenuItem>
          )}

          {onDelete && (
            <MenuItem
              onClick={() => {
                if (openPopover.row) onDelete(openPopover.row);
                handleClosePopover();
              }}
              sx={{ color: 'error.main' }}
            >
              <Iconify icon="solar:trash-bin-trash-bold" />
              Delete
            </MenuItem>
          )}
        </MenuList>
      </Popover>

      <TablePagination
        rowsPerPageOptions={[10, 25, 100]}
        component="div"
        count={filteredData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
}

export default CustomTable;
