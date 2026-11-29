/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication operations
 *   - name: Brands
 *     description: Brand management
 *   - name: Customers
 *     description: Profile access is self or Admin. Cart, checkout and customer order operations are customer self only; order ownership is checked in the database.
 *   - name: Employees
 *     description: Employee management
 *   - name: Roles
 *     description: Assignable employee roles loaded from the database; permission checks use role keys rather than numeric IDs.
 *   - name: Invoices
 *     description: Invoice operations
 *   - name: Orders
 *     description: Transitions are PENDING to CONFIRMED/CANCELLED and CONFIRMED to COMPLETED/CANCELLED. Terminal or repeated transitions return 409. Cancellation restores stock once; completion and invoice creation share one transaction.
 *   - name: Products
 *     description: Product management
 * 
 * /api/auth/customer/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new customer
 *     description: At most 50 registration attempts per IP per hour. The legacy walkin-pos username is reserved.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [full_name, username, password, phone]
 *             properties:
 *               full_name: { type: string, minLength: 1, maxLength: 100 }
 *               username: { type: string, pattern: '^[A-Za-z0-9_.-]{3,50}$' }
 *               password: { type: string, minLength: 8, description: Maximum 72 UTF-8 bytes }
 *               phone: { type: string, pattern: '^\+?[0-9]{9,15}$' }
 *               email: { type: string, maxLength: 255 }
 *               address: { type: string, maxLength: 255 }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Invalid customer data }
 *       409: { description: Username already exists }
 *       429: { description: Registration rate limit exceeded; see Retry-After }
 * 
 * /api/auth/customer/login:
 *   post:
 *     tags: [Auth]
 *     summary: Customer login
 *     description: ACTIVE customers only. At most 20 failed attempts per IP per 15 minutes; separate from employee login.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Success }
 *       429: { description: Login rate limit exceeded; see Retry-After }
 * 
 * /api/auth/employee/login:
 *   post:
 *     tags: [Auth]
 *     summary: Employee login
 *     description: At most 20 failed attempts per IP per 15 minutes; successful logins do not count.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Success }
 *       429: { description: Login rate limit exceeded; see Retry-After }
 * 
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Read the authenticated user's profile and current database role
 *     description: Each authenticated request checks current account existence and employee ACTIVE status/role in the database. No passwords or tokens are returned.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Current public profile }
 *       401: { description: Missing or unavailable account }
 *
 * /api/brands:
 *   get:
 *     tags: [Brands]
 *     summary: Get all brands
 *     responses:
 *       200: { description: Success }
 *   post:
 *     tags: [Brands]
 *     summary: Create a brand
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       201: { description: Created }
 * 
 * /api/brands/{id}:
 *   get:
 *     tags: [Brands]
 *     summary: Get brand by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   patch:
 *     tags: [Brands]
 *     summary: Patch brand fields
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               status: { type: string }
 *     responses:
 *       200: { description: Success }
 *   put:
 *     tags: [Brands]
 *     summary: Update brand (legacy PUT)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               status: { type: string }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Brands]
 *     summary: Delete brand
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers:
 *   get:
 *     tags: [Customers]
 *     summary: Get all customers
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Success }
 *   post:
 *     tags: [Customers]
 *     summary: Create customer manually
 *     description: Admin only. Uses the same validation and bcrypt hashing as customer registration; passwords are never returned.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [full_name, username, password, phone]
 *             properties:
 *               full_name: { type: string }
 *               username: { type: string }
 *               password: { type: string }
 *               phone: { type: string }
 *               email: { type: string }
 *               address: { type: string }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Invalid customer data }
 *       401: { description: Authentication required }
 *       403: { description: Admin permission required }
 *       409: { description: Username already exists }
 * 
 * /api/customers/{id}:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   patch:
 *     tags: [Customers]
 *     summary: Patch customer profile fields
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name: { type: string }
 *               phone: { type: string }
 *     responses:
 *       200: { description: Success }
 *   put:
 *     tags: [Customers]
 *     summary: Update customer (legacy PUT)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name: { type: string }
 *               phone: { type: string }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Customers]
 *     summary: Soft delete customer
 *     description: Sets status to DELETED, revokes customer access and preserves orders, invoices and cart history.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/cart:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer cart
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   post:
 *     tags: [Customers]
 *     summary: Add product to cart
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId: { type: integer }
 *               quantity: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/cart/{productId}:
 *   put:
 *     tags: [Customers]
 *     summary: Update cart item quantity
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Customers]
 *     summary: Remove item from cart
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/checkout:
 *   post:
 *     tags: [Customers]
 *     summary: Checkout cart
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               shipping_address: { type: string }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/orders:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer orders
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/orders/{orderId}:
 *   get:
 *     tags: [Customers]
 *     summary: Get specific order
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/customers/{id}/orders/{orderId}/cancel:
 *   put:
 *     tags: [Customers]
 *     summary: Cancel pending order
 *     description: Customer self only. Checks order ownership and restores stock exactly once inside the shared cancellation transaction. Only PENDING orders can be cancelled by customers.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cancel_reason]
 *             properties:
 *               cancel_reason: { type: string, minLength: 1, maxLength: 255 }
 *     responses:
 *       200: { description: Success }
 *       409: { description: Order cannot be cancelled in its current state }
 * 
 * /api/roles:
 *   get:
 *     tags: [Roles]
 *     summary: Get assignable employee roles
 *     description: Requires an authenticated employee. Returns ADMIN, EMPLOYEE and MANAGER using their actual database IDs. CUSTOMER and unknown roles are not assignable; no roles are deleted.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Role list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id: { type: integer }
 *                   name: { type: string }
 *                   role_key: { type: string, enum: [ADMIN, EMPLOYEE, MANAGER] }
 *       401: { description: Authentication required }
 *       403: { description: Employee permission required }
 *
 * /api/employees:
 *   get:
 *     tags: [Employees]
 *     summary: Get all employees
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Success }
 *   post:
 *     tags: [Employees]
 *     summary: Create employee
 *     description: role_id must refer to an assignable role returned by GET /api/roles. Optional email is trimmed, limited to 255 characters and validated; blank or null is stored as NULL. Invalid role or email returns 400.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name: { type: string }
 *               username: { type: string }
 *               password: { type: string }
 *               role_id: { type: integer }
 *               email: { type: string, format: email, maxLength: 255, nullable: true }
 *     responses:
 *       201: { description: Created }
 * 
 * /api/employees/{id}:
 *   get:
 *     tags: [Employees]
 *     summary: Get employee by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   put:
 *     tags: [Employees]
 *     summary: Update employee
 *     description: Requires an assignable role_id from GET /api/roles. Omitted email preserves the current value; blank or null clears it. Email is validated and returned in employee list/detail responses.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name: { type: string }
 *               status: { type: string }
 *               role_id: { type: integer }
 *               email: { type: string, format: email, maxLength: 255, nullable: true }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Employees]
 *     summary: Soft delete employee
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/invoices:
 *   get:
 *     tags: [Invoices]
 *     summary: Get all invoices
 *     description: Date filters use invoice created_at in Vietnam time (UTC+7), including the whole endDate. New completion invoices share the order completed_at timestamp.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Success }
 *       400: { description: Invalid date or startDate after endDate }
 *   post:
 *     tags: [Invoices]
 *     summary: Manual invoice creation is disabled
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       405: { description: Invoices are created only when completing an order }
 *
 * /api/invoices/{id}:
 *   get:
 *     tags: [Invoices]
 *     summary: Get invoice by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   put:
 *     tags: [Invoices]
 *     summary: Invoice updates are disabled
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       405: { description: Invoice history is read-only }
 *   delete:
 *     tags: [Invoices]
 *     summary: Invoice deletion is disabled
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       405: { description: Invoice history is read-only }
 * 
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: Get all orders
 *     description: startDate/endDate filter order creation dates in Vietnam time (UTC+7), including the whole endDate.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Success }
 *       400: { description: Invalid date or startDate after endDate }
 *   post:
 *     tags: [Orders]
 *     summary: Create a POS order
 *     description: employee_id comes from the authenticated employee. Client prices and totals are ignored. Omit customer_id or send null for walk-in orders. Set complete_now to true to complete the sale and issue its invoice in the same transaction as order creation and stock updates. The default creates a PENDING order.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Created }
 * 
 * /api/orders/stats:
 *   get:
 *     tags: [Orders]
 *     summary: Get order statistics
 *     description: Revenue and completed count use completed_at for COMPLETED orders. Total/pending use created_at, confirmed uses confirmed_at, cancelled uses cancelled_at. Whole-day date bounds use UTC+7. undated_completed_orders and undated_completed_amount report all completions missing dates; these only contribute to revenue without date filters.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Success }
 *       400: { description: Invalid date or startDate after endDate }
 * 
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by ID
 *     description: Customers can only read their own orders. EMPLOYEE, MANAGER and ADMIN can read orders for their work. A non-owned order returns 404.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   patch:
 *     tags: [Orders]
 *     summary: Patch pending or confirmed order contact and shipping fields
 *     description: Use approve, complete and cancel actions for status changes.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customer_name: { type: string }
 *               customer_phone: { type: string }
 *               shipping_address: { type: string }
 *     responses:
 *       200: { description: Success }
 *       400: { description: Invalid order fields }
 *       409: { description: Terminal order cannot be edited }
 *   put:
 *     tags: [Orders]
 *     summary: Edit pending/confirmed order contact or shipping details
 *     description: Metadata accepts only customer_name, customer_phone and shipping_address on PENDING/CONFIRMED orders. Financial totals, owner, creator and lifecycle timestamps cannot be edited. Status-only payloads use the locked action transaction.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Orders]
 *     summary: Cancel an order through the legacy DELETE URL
 *     description: Admin only; requires cancel_reason and delegates to cancelOrder. Restores stock once and preserves all order/invoice history. Terminal orders return 409.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cancel_reason]
 *             properties:
 *               cancel_reason: { type: string, minLength: 1, maxLength: 255 }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/orders/{id}/approve:
 *   put:
 *     tags: [Orders]
 *     summary: Approve an order
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/orders/{id}/complete:
 *   put:
 *     tags: [Orders]
 *     summary: Complete an order
 *     description: Requires CONFIRMED. Locks the order and creates one invoice in the same transaction. Invoice errors roll back completion. Terminal or repeated transitions return 409.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/orders/{id}/cancel:
 *   put:
 *     tags: [Orders]
 *     summary: Cancel an order
 *     description: Requires PENDING or CONFIRMED. Restores stock once in the same transaction as cancellation. cancel_reason is required and limited to 255 characters. Terminal or repeated transitions return 409.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 * 
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: Get public products
 *     description: Only ACTIVE products of ACTIVE brands. Preserves data array and adds pagination total/page/limit/offset/totalPages. Invalid numeric filters return 400.
 *     security: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, minimum: 0 }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number, minimum: 0 }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number, minimum: 0 }
 *     responses:
 *       200: { description: Success }
 *   post:
 *     tags: [Products]
 *     summary: Create product
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               price: { type: number }
 *               brandId: { type: integer }
 *               quantity: { type: integer }
 *     responses:
 *       201: { description: Created }
 * 
 * /api/products/admin:
 *   get:
 *     tags: [Products]
 *     summary: Manager and Admin product list
 *     description: Includes ACTIVE and INACTIVE products of all brands, with the same pagination metadata. Never includes DELETED products.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Management catalog }
 *       403: { description: Manager permission required }
 *
 * /api/products/{id}/quantity:
 *   get:
 *     tags: [Products]
 *     summary: Check quantity of a publicly visible product
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: quantity
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200: { description: Current availability }
 *       404: { description: Product unavailable }
 *
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product by ID
 *     description: Public visibility requires ACTIVE product and brand; otherwise 404.
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   patch:
 *     tags: [Products]
 *     summary: Partially update only the supplied product fields
 *     description: Validates brand, nonnegative price/integer stock, supported fields and ACTIVE/INACTIVE/DELETED status. Omitted fields are preserved. Deleted products cannot be modified.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 *   delete:
 *     tags: [Products]
 *     summary: Delete product
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 */
