import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { AddUserComponent } from './add-user/add-user.component';
import { MatDialog } from '@angular/material/dialog';
import { UsersService } from './users.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { CommonService } from '../../core/common.service';
import { MessageEnum } from '../../shared/enum/message.enum';
import { AlertComponent } from '../../shared/components/alert/alert.component';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, AfterViewInit {

  /** 
   * Columns displayed in the Material Table 
   * Order here determines the order shown in UI 
   */
  displayedColumns: string[] = ['name', 'email', 'mobile', 'address', 'pincode', 'role'];

  /** 
   * Data source for Material Table 
   * Stores the array of users fetched from API 
   */
  dataSource = new MatTableDataSource<any>([]);

  totalCount: number = 0;
  pageSize: number = 50;
  pageNo: number = 0;
  sortColumn: string = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  isLoader: boolean = false;

  /** Reference to the Material Paginator for handling pagination */
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private usersService: UsersService,
    private dialog: MatDialog,
    public commonService: CommonService
  ) { }

  /** 
   * Lifecycle hook - Runs once when component initializes 
   * Calls the API to load users into the table 
   */
  async ngOnInit() {
    await this.loadUsers();
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    if (this.commonService.isAdmin) {
      this.displayedColumns.push('actions');
    }
  }

  /** 
   * Lifecycle hook - Runs after view is initialized 
   * Attaches paginator to the data source 
   */
  ngAfterViewInit() {
  }

  /**
   * Loads the list of users from the backend API.
   * Sends pagination, sorting, and search parameters.
   * Updates the Material Table data source with the response.
   * 
   * @param {Object} params - API request parameters
   * @param {string} params.sortColumn - Column name to sort by (e.g., 'name')
   * @param {string} params.sortOrder - Sort direction ('asc' or 'desc')
   * @param {string} params.search - Search term for filtering results
   * @param {number} params.pageSize - Number of records per page
   * @param {number} params.pageNo - Current page number
   */
  async loadUsers() {
    const params = {
      sortColumn: this.sortColumn,
      sortOrder: this.sortOrder,
      search: "",
      pageSize: this.pageSize,
      pageNo: this.pageNo
    };

    try {
      this.isLoader = false;
      const resUsers = await this.usersService.getUsers(params);

      if (resUsers.statusCode === 200 && resUsers.status === 'success') {
        this.dataSource = new MatTableDataSource(resUsers.data.users)
        this.totalCount = resUsers.data.totalCount;
      } else {
        this.commonService.showError(resUsers.message || 'Failed to load users.')
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }

  /**
   * Handles the pagination event triggered by the Angular Material paginator.
   * Updates the current page size and page number, then reloads the user data accordingly.
   * @param event - The PageEvent object containing the new page size and page index.
   */
  handlePage(event: PageEvent) {
    this.pageSize = Number(event.pageSize);
    this.pageNo = Number(event.pageIndex);
    this.loadUsers();  // Reload users based on updated pagination parameters
  }

  /**
   * Handles the sorting event triggered by the Angular Material sort header.
   * Updates the sorting column and order; if sorting is cleared, it applies default sorting.
   * Then reloads the user data with the new sorting applied.
   * @param event - The Sort event object containing the active column and direction.
   */
  handleSort(event: Sort) {
    let sortColumn = event.active;
    let sortOrder: 'asc' | 'desc' = event.direction as 'asc' | 'desc';

    // If no sorting is applied (i.e., user clears sorting), set default sorting values
    if (!sortColumn || !sortOrder) {
      sortColumn = 'name';   // Default sort column
      sortOrder = 'asc';     // Default sort order
    }

    // Update the component's sorting parameters
    this.sortColumn = sortColumn;
    this.sortOrder = sortOrder;

    this.loadUsers();  // Reload users based on updated sorting parameters
  }


  /**
   * Opens a dialog for adding a new user or editing an existing user.
   * Passes the `userId` to the dialog if editing.
   * After closing the dialog, reloads the user list if a change was made.
   * 
   * @param {number} userId - ID of the user to edit. Pass `0` or `null` for adding a new user.
   */
  openAddUserDialog(userId: number) {
    const dialogRef = this.dialog.open(AddUserComponent, {
      width: '1300px',
      disableClose: true,
      data: { userId: userId } // Pass userId for editing existing user
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadUsers();
      }
    });
  }

  /**
   * Deletes a user from the system by making an API request.
   * Reloads the table after successful deletion.
   * 
   * @param {Object} user - User object containing at least the `id` property
   * @param {number} user.id - Unique identifier of the user to be deleted
   */
  async deleteUser(user: any) {
    try {
      const alretDialogRef = this.dialog.open(AlertComponent, {
        data: {
          title: 'Warning',
          message: `Are you sure want to  delete the role: ${user.name}`
        },
        width: '300px'
      });

      alretDialogRef.afterClosed().subscribe(async (isConfirm: boolean) => {
        if (isConfirm) {
          this.isLoader = true;
          const response = await this.usersService.deleteUser({ userId: user.id });

          if (response.statusCode === 200 && response.status === 'success') {
            this.commonService.showSuccess(response.message);
            await this.loadUsers();
          } else {
            this.commonService.showError(response.message || 'Failed to delete user.');
          }
        }
      });
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    }
  }
}
