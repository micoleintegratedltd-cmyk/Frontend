import Card from './Card';
import { cn } from '@/utils/cn';

/**
 * Table in a card (SV1 services, R5 billing history). Below md each row stacks, with the column
 * label before the values that set `mobileLabel`.
 * <DataTable label="Services" rowKey="id" rows={rows}
 *   columns={[{ key: 'name', label: 'Service', render: (row) => …, mobileLabel: false,
 *               align: 'right' }]} empty="No services yet." />
 * `render(row)` draws a cell (defaults to row[key]); `align="right"` right-aligns it on desktop.
 */
export default function DataTable({ label, columns, rows, rowKey = 'id', empty, className }) {
  if (rows.length === 0) {
    return (
      <Card rounded="xl" className={cn('p-6 text-muted', className)}>
        {empty}
      </Card>
    );
  }

  return (
    <Card rounded="xl" className={cn('overflow-hidden', className)}>
      <table className="w-full text-left" aria-label={label}>
        <thead className="hidden bg-surface md:table-header-group">
          <tr className="text-overline text-muted uppercase">
            {columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'py-4 pr-4 font-bold',
                  index === 0 && 'pl-6',
                  index === columns.length - 1 && 'pr-6',
                  column.align === 'right' && 'text-right',
                )}
              >
                {column.label ? column.label : <span className="sr-only">{column.key}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="flex flex-col md:table-row-group">
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              className="flex flex-col gap-2 border-t border-border px-5 py-4 first:border-t-0 md:table-row md:p-0 md:first:border-t"
            >
              {columns.map((column, index) => (
                <td
                  key={column.key}
                  className={cn(
                    'md:py-4 md:pr-4',
                    index === 0 && 'md:pl-6',
                    index === columns.length - 1 && 'md:pr-6',
                    column.align === 'right' && 'md:text-right',
                  )}
                >
                  {column.mobileLabel && (
                    <span className="text-sm text-muted md:hidden">{column.mobileLabel} </span>
                  )}
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
