import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { UsersService } from '../users.service';
import { RolesService } from '../../roles/roles.service';
import { CommonService } from '../../../core/common.service';
import { MessageEnum } from '../../../shared/enum/message.enum';
import { HttpStatusCode } from '@angular/common/http';
import { passwordValidator, patternValidator } from '../../../core/patern.validator';
import { MatSelect } from '@angular/material/select';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss']
})
export class AddUserComponent implements OnInit {
  @ViewChild("refName") private refName!: ElementRef<HTMLInputElement>;
  @ViewChild("refEmail") private refEmail!: ElementRef<HTMLInputElement>;
  @ViewChild("refMobile") private refMobile!: ElementRef<HTMLInputElement>;
  @ViewChild("refPassword") private refPassword!: ElementRef<HTMLInputElement>;
  @ViewChild("refAddress") private refAddress!: ElementRef<HTMLInputElement>;
  @ViewChild("refPincode") private refPincode!: ElementRef<HTMLInputElement>;
  @ViewChild("refRole") private refRole!: MatSelect;

  /** Reactive form for user data */
  fgUser!: FormGroup;

  /** List of available roles for dropdown */
  roles: { id: number, name: string }[] = [];

  /** Holds the current user ID (0 for new user, >0 for edit mode) */
  userId: number = 0;

  isLoader: boolean = false;

  /**
   * @param data - Data injected from parent component, contains `userId`
   * @param dialogRef - Reference to the current dialog
   * @param fb - FormBuilder for creating reactive forms
   * @param usersService - Service to manage user CRUD operations
   * @param rolesService - Service to fetch available roles
   */
  constructor(
    @Inject(MAT_DIALOG_DATA) private data: any,
    private dialogRef: MatDialogRef<AddUserComponent>,
    private fb: FormBuilder,
    private usersService: UsersService,
    private rolesService: RolesService,
    private commonService: CommonService
  ) { }

  /**
   * Lifecycle hook - initializes the form and loads data.
   * If editing an existing user, it will pre-fill the form.
   */
  async ngOnInit(): Promise<void> {
    this.createUserForm();
    await this.loadRoles();
    if (this.data.userId !== 0) {
      this.userId = this.data.userId;
      await this.getUser();
    }
  }

  /**
   * Loads role list for dropdown.
   * @private
   */
  private async loadRoles() {
    try {
      this.isLoader = true;
      const response = await this.rolesService.getRolesDropdown();
      if (response.statusCode === 200 && response.status === 'success') {
        this.roles = response.data.roles?.map((role: any) => ({
          id: role.id,
          name: role.role_name
        })) || [];
      } else {
        this.commonService.showError(response.message || 'Failed to load roles.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }

  /**
   * Creates the reactive form for user details.
   */
  createUserForm() {
    this.fgUser = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [
        Validators.required,
        patternValidator(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'invalidEmail')
      ]],
      mobile: ['', [
        Validators.required,
        patternValidator(/^[6-9]\d{9}$/, 'invalidMobile')
      ]],
      address: [''],
      pincode: ['', [patternValidator(/^\d{6}$/, 'invalidPincode')]],
      role: ['', [Validators.required]],
      password: ['', [passwordValidator()]]
    });
  }

  /**
   * Getters for each form control — makes template access cleaner
   * Example usage in template:
   * <input [formControl]="fcEmail" />
   * <div *ngIf="fcEmail.errors?.invalidEmail">Invalid Email</div>
   */
  get fcName(): FormControl {
    return this.fgUser.get('name') as FormControl;
  }

  get fcEmail(): FormControl {
    return this.fgUser.get('email') as FormControl;
  }

  get fcMobile(): FormControl {
    return this.fgUser.get('mobile') as FormControl;
  }

  get fcAddress(): FormControl {
    return this.fgUser.get('address') as FormControl;
  }

  get fcPincode(): FormControl {
    return this.fgUser.get('pincode') as FormControl;
  }

  get fcRole(): FormControl {
    return this.fgUser.get('role') as FormControl;
  }

  get fcPassword(): FormControl {
    return this.fgUser.get('password') as FormControl;
  }

  /**
   * Adds a new user by sending form data to the API.
   */
  async addUser() {
    try {
      const response = await this.usersService.addUser(this.fgUser.value);
      if (response.statusCode === HttpStatusCode.Created && response.status === 'success') {
        this.commonService.showSuccess(response.message);
        this.dialogRef.close(true);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'email-exist') {
        this.commonService.showError(response.message);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'mobile-exist') {
        this.commonService.showError(response.message);
      } else {
        this.commonService.showError(response.message || 'Failed to add user.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Fetches an existing user's details and fills the form.
   */
  async getUser(): Promise<void> {
    try {
      this.isLoader = true;
      const response = await this.usersService.getUser({ userId: this.userId });
      if (response.statusCode === 200 && response.status === 'success') {
        const { data } = response;
        this.fgUser.patchValue({
          name: data.name,
          email: data.email,
          mobile: data.mobile,
          address: data.address,
          pincode: data.pincode,
          role: data.role_id
        });
      } else {
        this.commonService.showError(response.message || 'Failed to get user');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }

  /**
   * Updates an existing user.
   */
  async updateUser() {
    try {
      const updatePayload = { userId: this.userId, ...this.fgUser.value };
      const response = await this.usersService.updateUser(updatePayload);

      if (response.statusCode === 200 && response.status === 'success') {
        this.commonService.showSuccess(response.message);
        this.dialogRef.close(true);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'email-exist') {
        this.commonService.showError(response.message);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'mobile-exist') {
        this.commonService.showError(response.message);
      } else {
        this.commonService.showError(response.message || 'Failed to add user.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Handles form submission.
   * If `userId` is 0, it adds a new user; otherwise, updates existing one.
   */
  async submitUser() {
    if (!this.fgUser.valid) {
      if (!this.fcName.valid) {
        this.refName.nativeElement.focus();
      } else if (!this.fcEmail.valid) {
        this.refEmail.nativeElement.focus();
      } else if (!this.fcMobile.valid) {
        this.refEmail.nativeElement.focus();
      } else if (!this.fcPassword.valid) {
        this.refPassword.nativeElement.focus();
      } else if (!this.fcAddress.valid) {
        this.refAddress.nativeElement.focus();
      } else if (!this.fcPincode.valid) {
        this.refPincode.nativeElement.focus();
      } else if (!this.fcRole.valid) {
        this.refRole.focus();
      }

      this.fgUser.markAllAsTouched();
      return false;
    }
    this.isLoader = true;
    if (this.userId === 0) {
      await this.addUser();
    } else {
      await this.updateUser();
    }
    this.isLoader = false;
    return false;
  }

  /**
   * Cancels the dialog without saving changes.
   */
  cancel() {
    this.dialogRef.close(false);
  }
}
