'use client';

import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, UserX, UserPlus } from 'lucide-react';

interface Seat {
  id: string;
  email: string | null;
  state: 'available' | 'reserved' | 'assigned' | 'suspended' | 'reclaimed' | 'expired';
  assigned_at: string | null;
}

const mockSeats: Seat[] = [
  { id: '1', email: 'alice@uni.edu', state: 'assigned', assigned_at: '2026-04-20' },
  { id: '2', email: 'bob@uni.edu', state: 'assigned', assigned_at: '2026-04-21' },
  { id: '3', email: 'charlie@uni.edu', state: 'suspended', assigned_at: '2026-03-15' },
  { id: '4', email: null, state: 'available', assigned_at: null },
];

export function SeatInventory() {
  const [seats, setSeats] = useState<Seat[]>(mockSeats);

  const handleReclaim = (id: string) => {
    setSeats(seats.map(s => s.id === id ? { ...s, state: 'reclaimed', email: null } : s));
  };

  const getBadgeVariant = (state: string) => {
    switch(state) {
      case 'assigned': return 'default';
      case 'available': return 'outline';
      case 'suspended': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold">Seat Inventory</h2>
          <p className="text-sm text-muted-foreground">Manage active licenses for your students.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><UserPlus className="h-4 w-4 mr-2"/> Assign Seat</Button>
        </div>
      </div>

      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email / User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {seats.map((seat) => (
              <TableRow key={seat.id}>
                <TableCell className="font-medium">{seat.email || '--'}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(seat.state) as any}>{seat.state}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{seat.assigned_at || '--'}</TableCell>
                <TableCell className="text-right">
                  {seat.state === 'assigned' ? (
                    <Button variant="ghost" size="sm" onClick={() => handleReclaim(seat.id)} className="text-destructive hover:bg-destructive/10">
                      <UserX className="h-4 w-4 mr-2" /> Reclaim
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" disabled>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
