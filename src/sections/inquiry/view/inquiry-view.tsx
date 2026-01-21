import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAllNewslettersQuery,  } from 'src/redux/newsletter/newsletterApi';

import CustomTable from 'src/components/table';

// ----------------------------------------------------------------------

const columns = [
  { id: 'firstname', label: 'First Name' },
  { id: 'lastname', label: 'Last Name' },
  { id: 'email', label: 'Email' },
  { id: 'mobileno', label: 'Mobile Number' },
  { id: 'description', label: 'Description' },
  { id: 'createdAt', label: 'Created At', isDate: true },
];

export function InquiryView() {
 
  const { data: newsletters } = useGetAllNewslettersQuery({}, { refetchOnMountOrArgChange: true });

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Inquiries List
          </Typography>
        </Box>

        <Card>
          <CustomTable
            data={newsletters?.data || []}
            columns={columns}
            defaultSortColumn="id"           
          />
        </Card>
      </DashboardContent>
     
    </>
  );
}
