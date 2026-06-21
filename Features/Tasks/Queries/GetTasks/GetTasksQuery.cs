using MediatR;
using Microsoft.EntityFrameworkCore;
using deneme.Common.Api;
using deneme.Data;
using deneme.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace deneme.Features.Tasks.Queries.GetTasks
{
    public record GetTasksQuery(string? Status = null, string? Priority = null, string? Search = null) 
        : IRequest<ApiResponse<IEnumerable<TodoTask>>>;

    public class GetTasksQueryHandler : IRequestHandler<GetTasksQuery, ApiResponse<IEnumerable<TodoTask>>>
    {
        private readonly AppDbContext _context;

        public GetTasksQueryHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<IEnumerable<TodoTask>>> Handle(GetTasksQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Tasks.AsQueryable();

            if (!string.IsNullOrEmpty(request.Status))
            {
                query = query.Where(t => t.Status.ToLower() == request.Status.ToLower());
            }

            if (!string.IsNullOrEmpty(request.Priority))
            {
                query = query.Where(t => t.Priority.ToLower() == request.Priority.ToLower());
            }

            if (!string.IsNullOrEmpty(request.Search))
            {
                string searchLower = request.Search.ToLower();
                query = query.Where(t => t.Title.ToLower().Contains(searchLower) || t.Description.ToLower().Contains(searchLower));
            }

            var tasks = await query.OrderByDescending(t => t.CreatedAt).ToListAsync(cancellationToken);
            return ApiResponse<IEnumerable<TodoTask>>.Success(tasks);
        }
    }
}
