import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
  LinearProgress,
  TableSortLabel
} from '@mui/material';
import {
  Bloodtype as BloodIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon
} from '@mui/icons-material';

const BloodStockTable = ({ data, onRowClick }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('hospital_name');
  const [order, setOrder] = useState('asc');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const getStockStatus = (quantity) => {
    if (quantity >= 50) return { label: 'Aman', color: 'success' };
    if (quantity >= 20) return { label: 'Sedang', color: 'warning' };
    if (quantity > 0) return { label: 'Kritis', color: 'error' };
    return { label: 'Habis', color: 'default' };
  };

  const sortedData = [...data].sort((a, b) => {
    const aValue = a[orderBy];
    const bValue = b[orderBy];
    
    if (orderBy === 'quantity') {
      return order === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    if (typeof aValue === 'string') {
      return order === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return order === 'asc' ? aValue - bValue : bValue - aValue;
  });

  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2 }}>
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'hospital_name'}
                  direction={orderBy === 'hospital_name' ? order : 'asc'}
                  onClick={() => handleSort('hospital_name')}
                >
                  Rumah Sakit / PMI
                </TableSortLabel>
              </TableCell>
              <TableCell>Kota</TableCell>
              <TableCell align="center">
                <TableSortLabel
                  active={orderBy === 'blood_type'}
                  direction={orderBy === 'blood_type' ? order : 'asc'}
                  onClick={() => handleSort('blood_type')}
                >
                  Gol. Darah
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={orderBy === 'quantity'}
                  direction={orderBy === 'quantity' ? order : 'asc'}
                  onClick={() => handleSort('quantity')}
                >
                  Stok
                </TableSortLabel>
              </TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="center">Update Terakhir</TableCell>
              <TableCell align="center">Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, index) => {
              const status = getStockStatus(row.quantity);
              return (
                <TableRow 
                  key={index}
                  hover
                  sx={{ 
                    cursor: onRowClick ? 'pointer' : 'default',
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                  onClick={() => onRowClick?.(row)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BloodIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {row.hospital_name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{row.city}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.blood_type}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {row.quantity}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(row.quantity / 100) * 100}
                        color={status.color}
                        sx={{ width: 60, height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      icon={row.quantity > 0 ? <CheckIcon /> : <WarningIcon />}
                      label={status.label}
                      size="small"
                      color={status.color}
                      variant={status.color === 'default' ? 'outlined' : 'filled'}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title={new Date(row.last_updated).toLocaleString()}>
                      <Typography variant="caption">
                        {new Date(row.last_updated).toLocaleDateString('id-ID')}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Lihat Detail">
                      <IconButton size="small" color="primary">
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Baris per halaman"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} dari ${count}`}
      />
    </Paper>
  );
};

export default BloodStockTable;